import type { Product } from "@/lib/api/types";
import { slugify } from "@/lib/admin/array";
import { readParts } from "./content";
import type { Env } from "./env";
import { SITE_URL } from "@/lib/site";
import { backdropOf, jpegOf, savePhoto } from "./photos";

/** The owners' Shopier store. Docs: https://developer.shopier.com/reference */
const API = "https://api.shopier.com/v1";
const PAGE = 50;
/** New pieces per run: each photo is stored in a dozen sizes. The rest come with the next run. */
const NEW_AT_ONCE = 10;
/** Pieces deleted per run. */
const GONE_AT_ONCE = 30;
/** One full comparison at a time; a run that broke off blocks the next ones only this long. */
const LOCK = 10 * 60_000;
/** Comparisons that write, per run: D1 allows a run about a thousand statements. */
const WORK_AT_ONCE = 150;
const GONE = -1;
const SENDING = -2;

type Shopier = Pick<Env, "DB" | "IMAGES" | "PHOTOS" | "ASSETS" | "SHOPIER_TOKEN">;
type Kind = { id: string; title: string };
type Item = {
  id: string;
  title: string;
  description?: string;
  type: string;
  dateCreated: string;
  media?: { url: string; placement: number }[];
  priceData: { currency: string; price: string; discountedPrice?: string };
  stockQuantity: number;
  categories?: { title: string }[];
  customListing?: boolean;
};

async function call(env: Shopier, path: string, method = "GET", body?: object) {
  return fetch(API + path, {
    method,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${env.SHOPIER_TOKEN}`,
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
    // adding a piece takes longer: Shopier fetches its photos
    signal: AbortSignal.timeout(method === "POST" ? 60_000 : 10_000),
  });
}
const failed = (r: Response) => new Error(`Shopier answered ${r.status}`);

/** null: no longer on Shopier. */
async function one(env: Shopier, id: string): Promise<Item | null> {
  const r = await call(env, `/products/${id}`);
  if (r.status === 404) return null;
  if (!r.ok) throw failed(r);
  return (await r.json()) as Item;
}

async function everything(env: Shopier) {
  const page = async (n: number) => {
    const r = await call(env, `/products?limit=${PAGE}&page=${n}`);
    if (!r.ok) throw failed(r);
    const pages = Number(r.headers.get("shopier-pagination-total-pages"));
    return { items: (await r.json()) as Item[], pages };
  };
  const first = await page(1);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, first.pages - 1) }, (_, i) => page(i + 2)),
  );
  return [first, ...rest].flatMap((p) => p.items);
}

/* ---- a Shopier listing as a product of the site ---- */

const plain = (html: string) =>
  html
    .replace(/<br\s*\/?>|<\/(p|div|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

/** "Yükseklik: 8 cm / Çap: 7 cm / note / tüm ürünler el yapımıdır…" -> size line and own note. */
export function textOf(html: string) {
  const lines = plain(html)
    .split(/tüm ürünler/i)[0]
    .split("\n")
    .map((l) =>
      l
        .replace(/^[\s*]+/, "")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter(Boolean);
  const isSize = (l: string) => /\d\s*cm/i.test(l);
  return {
    sizeText: lines.filter(isSize).join(" · ").replace("İp Dahil Uzunluk", "İp dahil uzunluk"),
    description: lines
      .filter((l) => !isSize(l))
      .join("\n")
      .replace("Polimer Kil'den", "Polimer kilden"),
  };
}

/** What is the same in both shops besides the stock. */
type Details = Pick<Product, "name" | "price" | "sizeText" | "description">;
const KEYS = ["name", "price", "sizeText", "description"] as const;
const theirDetails = (x: Item): Details => ({
  name: plain(x.title).replace(/\s+/g, " ").trim(),
  price: Math.round(Number(x.priceData.discountedPrice || x.priceData.price)),
  ...textOf(x.description ?? ""),
});
const TAIL = `tüm ürünler el yapımıdır ve her üründen sadece bir adet vardır.
kargolarınız 1-3 gün içerisinde kargoya teslim edilir.
ürünleri bulaşık makinesinde yıkamayınız.
sorularınız var ise mail adresimizden iletişime geçebilirsiniz.`;
const safe = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Shopier drops <br> from what is sent, so every line is a block. `was`: its old text, for the lines all listings end with. */
export function htmlOf(d: Pick<Details, "sizeText" | "description">, was = "") {
  const old = plain(was);
  const at = old.search(/tüm ürünler/i);
  const lines = (t: string) =>
    t
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
  const own = [...d.sizeText.split(" · "), ...lines(d.description)].filter(Boolean).map(safe);
  return [...own, "&nbsp;", ...lines(at < 0 ? TAIL : old.slice(at)).map(safe)]
    .map((l) => `<div>${l}</div>`)
    .join("\n");
}
/** Ours, as it would come back from Shopier: only real differences count. */
const ourDetails = (p: Product): Details => ({
  name: p.name.replace(/\s+/g, " ").trim(),
  price: p.price,
  ...textOf(htmlOf(p)),
});

/** The name says more than Shopier's own categories, which are often empty and do not know "kupa". */
const KINDS: [RegExp, string][] = [
  [/slug/, "slugs"],
  [/kupa/, "kupa"],
  [/bardak|bardağ/, "bardak"],
  [/kase|tabak|mama kab/, "kase"],
  [/charm/, "charm"],
  [/küllük|küllüğ/, "kulluk"],
];
export function categoryOf(title: string, shopier: string[], ours: string[]) {
  const kind = (text: string) => {
    const t = text.toLocaleLowerCase("tr");
    const id = KINDS.find(([re]) => re.test(t))?.[1];
    return id && ours.includes(id) ? id : undefined;
  };
  return (
    kind(title) ??
    shopier.map(kind).find(Boolean) ??
    // one the owners made in the panel, with the same name there
    shopier.map(slugify).find((id) => ours.includes(id)) ??
    (ours.includes("sus") ? "sus" : ours[0])
  );
}

/** Where a piece goes when its category was changed on Shopier. "Kupa" is a "Bardak" there. */
function movedTo(x: Item, now: string, ours: string[]) {
  const titles = x.categories?.map((c) => c.title) ?? [];
  if (!titles.length) return now;
  const to = categoryOf("", titles, ours);
  return to === "bardak" && /kupa/i.test(x.title) && ours.includes("kupa") ? "kupa" : to;
}

/* ---- photos and category: each side has its own words for them ---- */

type Extra = { urls: string[]; srcs: string[]; kinds: string[]; cat: string };
const urlsOf = (x: Item) =>
  (x.media ?? []).toSorted((a, b) => a.placement - b.placement).map((m) => m.url);
const kindsOf = (x: Item) => (x.categories ?? []).map((c) => c.title).sort();
const extraOf = (x: Item, p: Pick<Product, "images" | "categoryId">): Extra => ({
  urls: urlsOf(x),
  srcs: p.images.map((m) => m.src),
  kinds: kindsOf(x),
  cat: p.categoryId,
});
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Shopier's photos, stored here. All are fetched first: a new one can take a minute to be there. */
async function fetchPhotos(env: Shopier, urls: string[], slug: string, name: string) {
  const files = await Promise.all(
    urls.map(async (url) => {
      const r = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      if (!r.ok) throw new Error(`photo ${r.status}`);
      return r.arrayBuffer();
    }),
  );
  const clean = name.replace(/"/g, "");
  const images: Product["images"] = [];
  for (const photo of files)
    images.push({
      src: await savePhoto(env, slug, photo),
      alt: images.length ? `${clean}, ${images.length + 1}. görsel` : `${clean}, el yapımı`,
      transparent: false,
      bg: await backdropOf(env, photo),
    });
  return images;
}
/** Ours for Shopier, which takes five at most and fetches them from the site. */
const mediaOf = (env: Shopier, images: Product["images"]) =>
  Promise.all(
    images.slice(0, 5).map(async (m, i) => ({
      type: "image",
      url: SITE_URL + (await jpegOf(env, m.src)),
      placement: i + 1,
    })),
  );

async function add(env: Shopier, x: Item, slugs: Set<string>, categories: string[]) {
  const details = theirDetails(x);
  const { name } = details;
  const base = slugify(name) || "urun";
  let slug = base;
  for (let n = 2; slugs.has(slug); n++) slug = `${base}-${n}`;
  slugs.add(slug);

  const images = await fetchPhotos(env, urlsOf(x), slug, name);
  const p: Product = {
    id: `s${x.id}`,
    slug,
    ...details,
    categoryId: categoryOf(name, x.categories?.map((c) => c.title) ?? [], categories),
    stock: x.stockQuantity,
    images,
    createdAt: new Date(x.dateCreated.replace(/([+-]\d\d)(\d\d)$/, "$1:$2")).toISOString(),
  };
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO products (id, slug, price, stock, published, created_at, data)
       VALUES (?, ?, ?, ?, 1, ?, ?)`,
    ).bind(p.id, p.slug, p.price, p.stock, p.createdAt, JSON.stringify(p)),
    env.DB.prepare("INSERT OR REPLACE INTO shopier VALUES (?, ?, ?, ?, ?)").bind(
      p.id,
      p.stock,
      x.id,
      JSON.stringify(details),
      JSON.stringify(extraOf(x, p)),
    ),
  ]);
}

/* ---- a product of the site as a Shopier listing ---- */

const THEIR_KIND: Record<string, RegExp> = {
  bardak: /bardak/,
  kupa: /bardak/,
  kase: /kase/,
  charm: /charm/,
  slugs: /slug/,
  kulluk: /küllük/,
  sus: /^süs/,
};

const kindFor = (cat: string, kinds: Kind[]) =>
  kinds.find((k) => slugify(k.title) === cat) ??
  kinds.find((k) => THEIR_KIND[cat]?.test(k.title.toLocaleLowerCase("tr")));

/** Adds a piece made in the panel to Shopier. The mark comes first, so that a lost answer never makes a second one. */
async function send(env: Shopier, p: Product, kinds: Kind[]) {
  const media = await mediaOf(env, p.images);
  const kind = kindFor(p.categoryId, kinds);
  const mark = await env.DB.prepare("INSERT OR IGNORE INTO shopier VALUES (?, ?, NULL, NULL, NULL)")
    .bind(p.id, SENDING)
    .run();
  if (!mark.meta.changes) return false;
  const r = await call(env, "/products", "POST", {
    title: p.name.trim(),
    description: htmlOf(p),
    type: "physical",
    media,
    // as on the owners' other listings: the seller pays, 150 TL
    priceData: { currency: "TRY", price: String(p.price), shippingPrice: "150" },
    shippingPayer: "sellerPays",
    stockQuantity: p.stock,
    ...(kind && { categories: [{ categoryId: kind.id }] }),
  });
  if (r.ok) {
    await link(env, p, (await r.json()) as Item);
    return true;
  }
  // refused, so it is surely not there: free for another try. After a 5xx the next run looks first.
  if (r.status < 500)
    await env.DB.prepare("DELETE FROM shopier WHERE product_id = ? AND stock = ?")
      .bind(p.id, SENDING)
      .run();
  throw new Error(`Shopier answered ${r.status}: ${(await r.text()).slice(0, 300)}`);
}
const link = (env: Shopier, p: Product, x: Item) =>
  env.DB.prepare(
    "UPDATE shopier SET stock = ?, listing = ?, details = ?, extra = ? WHERE product_id = ?",
  )
    .bind(
      x.stockQuantity,
      String(x.id),
      JSON.stringify(theirDetails(x)),
      JSON.stringify(extraOf(x, p)),
      p.id,
    )
    .run();

/* ---- the two shops as one ---- */

type Row = {
  id: string;
  stock: number;
  price: number;
  data: string;
  base: number | null;
  listing: string | null;
  details: string | null;
  extra: string | null;
  held: number;
};

/** Makes one piece the same on both sides. null: it was already. True: the site's own side changed. */
async function settle(env: Shopier, p: Row, x: Item) {
  const known = p.base !== null && p.base !== GONE;
  const theirStock = x.stockQuantity;
  const sold = known ? theirStock - p.base! : 0;
  // sold there while someone pays here: wait for how the payment ends, or a failed one would put it back
  if (p.held && (!known || p.stock + sold < 0)) return null;
  // never compared before: what Shopier says is right
  const stock = known ? Math.max(0, p.stock + sold) : theirStock;

  const product = { ...(JSON.parse(p.data) as Product), price: p.price };
  const ours = ourDetails(product);
  const theirs = theirDetails(x);
  const base = p.details ? (JSON.parse(p.details) as Details) : null;
  const take = KEYS.filter(
    (k) => theirs[k] !== ours[k] && (base ? theirs[k] !== base[k] : theirs[k]),
  );
  const next = { ...ours, ...Object.fromEntries(take.map((k) => [k, theirs[k]])) };
  const give = KEYS.filter((k) => next[k] !== theirs[k]);

  const news = !known || sold || !base || KEYS.some((k) => theirs[k] !== base[k]);
  if (!news && !give.length && stock === theirStock) return null;
  if (news) {
    const same = `(SELECT stock FROM shopier WHERE product_id = ?1) IS ?3
      AND (SELECT details FROM shopier WHERE product_id = ?1) IS ?4`;
    const changed = { ...product, ...Object.fromEntries(take.map((k) => [k, theirs[k]])) };
    const done = await env.DB.batch([
      env.DB.prepare(
        `UPDATE products SET stock = ${known ? "MAX(0, stock + ?2)" : "?2"} WHERE id = ?1 AND ${same}`,
      ).bind(p.id, known ? sold : theirStock, p.base, p.details),
      // not over something the owner saved a moment ago
      env.DB.prepare(
        `UPDATE products SET data = ?2, price = ?5 WHERE id = ?1 AND data = ?6 AND price = ?7 AND ${same}`,
      ).bind(p.id, JSON.stringify(changed), p.base, p.details, changed.price, p.data, p.price),
      env.DB.prepare(
        `INSERT INTO shopier VALUES (?1, ?2, ?5, ?6, NULL) ON CONFLICT(product_id) DO UPDATE
         SET stock = ?2, listing = ?5, details = ?6 WHERE stock IS ?3 AND details IS ?4`,
      ).bind(p.id, theirStock, p.base, p.details, x.id, JSON.stringify(theirs)),
    ]);
    // another run was faster
    if (!done[0].meta.changes) return null;
  }
  if (stock !== theirStock || give.length) {
    const r = await call(env, `/products/${x.id}`, "PUT", {
      ...(stock !== theirStock && { stockQuantity: stock }),
      ...(give.includes("name") && { title: next.name }),
      ...(give.includes("price") && {
        priceData: { currency: "TRY", price: String(next.price), discount: false },
      }),
      ...(give.some((k) => k === "sizeText" || k === "description") && {
        description: htmlOf(next, x.description),
      }),
    });
    if (!r.ok) throw failed(r);
    await env.DB.prepare(
      "UPDATE shopier SET stock = ?, details = ? WHERE product_id = ? AND stock = ? AND details = ?",
    )
      .bind(stock, JSON.stringify(next), p.id, theirStock, JSON.stringify(theirs))
      .run();
  }
  return stock !== p.stock || take.length > 0;
}

/** The same for photos and category. Runs after settle, which makes the piece's row. */
async function settleExtra(env: Shopier, p: Row, x: Item, kinds: () => Promise<Kind[]>) {
  const was = p.extra ? (JSON.parse(p.extra) as Extra) : null;
  const seen = extraOf(x, JSON.parse(p.data) as Product);
  if (was && same(was, seen)) return null;
  const save = (e: Extra) =>
    env.DB.prepare("UPDATE shopier SET extra = ? WHERE product_id = ? AND extra IS ?")
      .bind(JSON.stringify(e), p.id, p.extra)
      .run();
  // the first time there is nothing to tell who changed what
  if (!was) {
    await save(seen);
    return false;
  }
  const photosIn = !same(was.urls, seen.urls);
  const kindIn = !same(was.kinds, seen.kinds);
  let changed = false;
  if (photosIn || kindIn) {
    const now = await env.DB.prepare("SELECT data FROM products WHERE id = ?")
      .bind(p.id)
      .first<{ data: string }>();
    if (!now) return null;
    const product = JSON.parse(now.data) as Product;
    if (photosIn && seen.urls.length)
      product.images = await fetchPhotos(env, seen.urls, product.slug, product.name);
    if (kindIn) {
      const ours = (await readParts(env)).categories.map((c) => c.id);
      product.categoryId = movedTo(x, product.categoryId, ours);
    }
    const put = await env.DB.prepare("UPDATE products SET data = ?1 WHERE id = ?2 AND data = ?3")
      .bind(JSON.stringify(product), p.id, now.data)
      .run();
    // the owner saved meanwhile: next time
    if (!put.meta.changes) return null;
    seen.srcs = product.images.map((m) => m.src);
    seen.cat = product.categoryId;
    changed = true;
  }
  const photosOut = !photosIn && !same(was.srcs, seen.srcs);
  const kind = !kindIn && was.cat !== seen.cat ? kindFor(seen.cat, await kinds()) : undefined;
  if (photosOut || kind) {
    const images = (JSON.parse(p.data) as Product).images;
    const r = await call(env, `/products/${x.id}`, "PUT", {
      ...(photosOut && { media: await mediaOf(env, images) }),
      ...(kind && { categories: [{ categoryId: kind.id }] }),
    });
    if (!r.ok) throw new Error(`Shopier answered ${r.status}: ${(await r.text()).slice(0, 300)}`);
    // its own addresses for what it was just given
    const after = (await r.json()) as Item;
    seen.urls = urlsOf(after);
    seen.kinds = kindsOf(after);
  }
  await save(seen);
  return changed;
}

/**
 * Makes both shops the same. With `ids`: only those pieces. Without (worker.mjs, every minute): all of
 * them, and a piece added or deleted on one side is added or deleted on the other.
 */
export async function syncShopier(env: Shopier, ids?: string[]) {
  const done = { changed: 0, added: 0, sent: 0, deleted: 0, failed: 0 };
  // a try on this computer must not sell out real pieces
  if (!env.SHOPIER_TOKEN || process.env.NODE_ENV === "development") return done;
  if (ids) return compare(env, ids, done);
  const now = Date.now();
  const lock = await env.DB.prepare(
    `INSERT INTO locks VALUES ('shopier', ?1)
     ON CONFLICT(name) DO UPDATE SET until = ?1 WHERE until < ?2`,
  )
    .bind(now + LOCK, now)
    .run();
  if (!lock.meta.changes) return done;
  try {
    return await compare(env, undefined, done);
  } finally {
    await env.DB.prepare("UPDATE locks SET until = 0 WHERE name = 'shopier'").run();
  }
}

type Done = { changed: number; added: number; sent: number; deleted: number; failed: number };
async function compare(env: Shopier, ids: string[] | undefined, done: Done) {
  // read before Shopier is asked: a sale in between is then seen as a difference, never lost
  const { results } = await env.DB.prepare(
    `SELECT p.id, p.stock, p.price, p.data, s.stock base, s.details, s.extra,
       COALESCE(s.listing, CASE WHEN p.id GLOB 's[0-9]*' THEN SUBSTR(p.id, 2) END) listing,
       EXISTS (SELECT 1 FROM order_items i JOIN orders o
         ON o.id = i.order_id WHERE i.product_id = p.id AND o.status = 'pending') held
     FROM products p LEFT JOIN shopier s ON s.product_id = p.id ORDER BY p.stock = 0, p.created_at DESC`,
  ).all<Row>();
  const ours = results.filter((p) => p.listing && (!ids || ids.includes(p.id)));
  const attempt = async (id: string, job: () => Promise<unknown>) => {
    try {
      await job();
    } catch (e) {
      done.failed++;
      console.error("shopier", id, e);
    }
  };

  const items = ids
    ? (await Promise.all(ours.map((p) => one(env, p.listing!)))).filter((x) => x !== null)
    : await everything(env);
  const theirs = new Map(items.map((x) => [String(x.id), x]));
  const gone = ours.filter((p) => !theirs.has(p.listing!) && p.base !== GONE && !p.held);
  // a fault or a closed store, not the owners' work
  if (gone.length > Math.max(5, ours.length / 4))
    throw new Error(`${gone.length} pieces are missing on Shopier at once, nothing was changed`);

  let asked: Promise<Kind[]> | undefined;
  const kinds = () => (asked ??= readKinds(env));
  let work = 0;
  for (const p of ours) {
    const x = theirs.get(p.listing!);
    if (work >= WORK_AT_ONCE) break;
    if (x && Number.isInteger(x.stockQuantity) && x.stockQuantity >= 0)
      await attempt(p.id, async () => {
        const main = await settle(env, p, x);
        const extra = await settleExtra(env, p, x, kinds);
        if (main !== null || extra !== null) work++;
        if (main || extra) done.changed++;
      });
  }
  for (const p of gone.slice(0, GONE_AT_ONCE))
    await attempt(p.id, async () => {
      // the list can skip a piece when another one is deleted while it is read
      if (!ids && (await one(env, p.listing!))) return;
      await env.DB.batch([
        // one that was never seen there is only sold out: it may have been taken off for another reason
        env.DB.prepare(
          p.base === null
            ? "UPDATE products SET stock = 0 WHERE id = ?"
            : "DELETE FROM products WHERE id = ?",
        ).bind(p.id),
        env.DB.prepare(
          `INSERT INTO shopier VALUES (?1, ?2, ?3, NULL, NULL)
           ON CONFLICT(product_id) DO UPDATE SET stock = ?2, details = NULL, extra = NULL`,
        ).bind(p.id, GONE, p.listing),
      ]);
      if (p.base === null) done.changed++;
      else done.deleted++;
    });

  if (!ids) {
    await deleteThere(env, theirs, ours.length, attempt, done);
    await addMissing(env, results, items, kinds, attempt, done);
  }
  if (done.changed || done.added || done.sent || done.deleted) await refreshPages(env);
  return done;
}

async function readKinds(env: Shopier) {
  const r = await call(env, "/categories?limit=50");
  if (!r.ok) throw failed(r);
  return (await r.json()) as Kind[];
}

/** What the owners deleted in the panel. The row stays, marked, so the piece does not come back. */
async function deleteThere(
  env: Shopier,
  theirs: Map<string, Item>,
  all: number,
  attempt: (id: string, job: () => Promise<unknown>) => Promise<void>,
  done: Done,
) {
  const { results } = await env.DB.prepare(
    `SELECT product_id id, listing FROM shopier
     WHERE stock >= 0 AND listing IS NOT NULL AND product_id NOT IN (SELECT id FROM products)`,
  ).all<{ id: string; listing: string }>();
  // an emptied or half restored database must not empty the store
  if (results.length > Math.max(5, all / 4))
    throw new Error(`${results.length} pieces are missing here at once, nothing was deleted`);
  for (const { id, listing } of results.slice(0, GONE_AT_ONCE))
    await attempt(id, async () => {
      if (theirs.has(listing)) {
        const r = await call(env, `/products/${listing}`, "DELETE");
        if (!r.ok && r.status !== 404) throw failed(r);
        done.deleted++;
      }
      await env.DB.prepare("UPDATE shopier SET stock = ? WHERE product_id = ?")
        .bind(GONE, id)
        .run();
    });
}

async function addMissing(
  env: Shopier,
  rows: Row[],
  items: Item[],
  askKinds: () => Promise<Kind[]>,
  attempt: (id: string, job: () => Promise<unknown>) => Promise<void>,
  done: Done,
) {
  const marks = await env.DB.prepare("SELECT product_id, listing FROM shopier").all<{
    product_id: string;
    listing: string | null;
  }>();
  const old = new Set([...rows, ...marks.results].map((r) => r.listing));

  // a piece whose answer got lost: it is either there by now, or has to be sent again
  const sending = rows.filter((p) => p.base === SENDING);
  for (const p of sending) {
    const product = JSON.parse(p.data) as Product;
    const { name } = ourDetails(product);
    const x = items.find((i) => !old.has(String(i.id)) && theirDetails(i).name === name);
    if (x) {
      old.add(String(x.id));
      await link(env, product, x);
      done.sent++;
    } else
      await env.DB.prepare("DELETE FROM shopier WHERE product_id = ? AND stock = ?")
        .bind(p.id, SENDING)
        .run();
  }

  const unsent = rows
    .filter((p) => !p.listing && p.base === null && p.stock > 0 && !p.held)
    .slice(0, NEW_AT_ONCE);
  if (unsent.length) {
    const kinds = await askKinds();
    for (const p of unsent)
      await attempt(p.id, async () => {
        const product = { ...(JSON.parse(p.data) as Product), price: p.price, stock: p.stock };
        if (await send(env, product, kinds)) done.sent++;
      });
  }

  const fresh = items
    .filter(
      (x) =>
        !old.has(String(x.id)) &&
        x.stockQuantity > 0 &&
        x.type === "physical" &&
        x.priceData.currency === "TRY" &&
        !x.customListing &&
        x.media?.length,
    )
    .toSorted((a, b) => Number(a.id) - Number(b.id))
    .slice(0, NEW_AT_ONCE);
  if (!fresh.length) return;
  const all = await env.DB.prepare("SELECT slug FROM products").all<{ slug: string }>();
  const slugs = new Set(all.results.map((r) => r.slug));
  const categories = (await readParts(env)).categories.map((c) => c.id);
  for (const x of fresh)
    await attempt(x.id, async () => {
      await add(env, x, slugs, categories);
      done.added++;
    });
}

/** What revalidatePath("/", "layout") does, for code that runs outside a request of the site. */
const refreshPages = (env: Pick<Env, "DB">) =>
  env.DB.prepare(
    "UPDATE revalidations SET revalidatedAt = ?1, stale = ?1 WHERE tag LIKE '%/_N_T_/layout'",
  )
    .bind(Date.now())
    .run();
