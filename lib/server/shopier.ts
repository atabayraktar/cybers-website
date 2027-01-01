import type { Product } from "@/lib/api/types";
import { slugify } from "@/lib/admin/array";
import { readParts } from "./content";
import type { Env } from "./env";
import { backdropOf, savePhoto } from "./photos";

/** The owners' Shopier store. Docs: https://developer.shopier.com/reference */
const API = "https://api.shopier.com/v1";
const PAGE = 50;
/** New pieces per run: each photo is stored in a dozen sizes. The rest come with the next run. */
const NEW_AT_ONCE = 5;
/** More pieces than this gone at once looks like a fault or a closed store, not like the owners' work. */
const GONE_AT_ONCE = 30;
const GONE = -1;

type Shopier = Pick<Env, "DB" | "IMAGES" | "PHOTOS" | "SHOPIER_TOKEN">;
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

async function call(env: Shopier, path: string, stockQuantity?: number) {
  const put = stockQuantity !== undefined;
  return fetch(API + path, {
    method: put ? "PUT" : "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${env.SHOPIER_TOKEN}`,
      ...(put && { "Content-Type": "application/json" }),
    },
    body: put ? JSON.stringify({ stockQuantity }) : undefined,
    signal: AbortSignal.timeout(10_000),
  });
}
const failed = (r: Response) => new Error(`Shopier answered ${r.status}`);

/** null: no longer on Shopier. */
async function one(env: Shopier, id: string): Promise<Item | null> {
  const r = await call(env, `/products/${id.slice(1)}`);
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
    .replace(/&amp;/g, "&");

/** "Yükseklik: 8 cm / Çap: 7 cm / note / tüm ürünler el yapımıdır…" -> size line and own note. */
export function textOf(html: string) {
  const lines = plain(html)
    .split(/tüm ürünler/i)[0]
    .split("\n")
    .map((l) => l.replace(/^[\s*]+/, "").trim())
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
  for (const text of [title, ...shopier]) {
    const t = text.toLocaleLowerCase("tr");
    const id = KINDS.find(([re]) => re.test(t))?.[1];
    if (id && ours.includes(id)) return id;
  }
  return ours.includes("sus") ? "sus" : ours[0];
}

async function add(env: Shopier, x: Item, slugs: Set<string>, categories: string[]) {
  const name = plain(x.title).trim();
  const base = slugify(name) || "urun";
  let slug = base;
  for (let n = 2; slugs.has(slug); n++) slug = `${base}-${n}`;
  slugs.add(slug);

  const images: Product["images"] = [];
  const clean = name.replace(/"/g, "");
  for (const m of (x.media ?? []).toSorted((a, b) => a.placement - b.placement)) {
    const r = await fetch(m.url, { signal: AbortSignal.timeout(20_000) });
    if (!r.ok) throw new Error(`photo ${r.status}`);
    const photo = await r.arrayBuffer();
    images.push({
      src: await savePhoto(env, slug, photo),
      alt: images.length ? `${clean}, ${images.length + 1}. görsel` : `${clean}, el yapımı`,
      transparent: false,
      bg: await backdropOf(env, photo),
    });
  }
  const p: Product = {
    id: `s${x.id}`,
    slug,
    name,
    categoryId: categoryOf(name, x.categories?.map((c) => c.title) ?? [], categories),
    price: Math.round(Number(x.priceData.discountedPrice || x.priceData.price)),
    stock: x.stockQuantity,
    ...textOf(x.description ?? ""),
    images,
    createdAt: new Date(x.dateCreated.replace(/([+-]\d\d)(\d\d)$/, "$1:$2")).toISOString(),
  };
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO products (id, slug, price, stock, published, created_at, data)
       VALUES (?, ?, ?, ?, 1, ?, ?)`,
    ).bind(p.id, p.slug, p.price, p.stock, p.createdAt, JSON.stringify(p)),
    env.DB.prepare("INSERT OR REPLACE INTO shopier VALUES (?, ?)").bind(p.id, p.stock),
  ]);
}

/* ---- the two shops as one ---- */

type Row = { id: string; stock: number; base: number | null; held: number };

/** Makes the stock of one piece the same on both sides. True when the site's own stock changed. */
async function settle(env: Shopier, p: Row, theirs: number) {
  const known = p.base !== null && p.base !== GONE;
  const sold = known ? theirs - p.base! : 0;
  // sold there while someone pays here: wait for how the payment ends, or a failed one would put it back
  if (p.held && (!known || p.stock + sold < 0)) return false;
  // never compared before: what Shopier says is right
  const stock = known ? Math.max(0, p.stock + sold) : theirs;
  if (!known || sold) {
    const [done] = await env.DB.batch([
      env.DB.prepare(
        `UPDATE products SET stock = ${known ? "MAX(0, stock + ?2)" : "?2"} WHERE id = ?1
         AND (SELECT stock FROM shopier WHERE product_id = ?1) IS ?3`,
      ).bind(p.id, known ? sold : theirs, p.base),
      env.DB.prepare(
        `INSERT INTO shopier VALUES (?1, ?2)
         ON CONFLICT(product_id) DO UPDATE SET stock = ?2 WHERE stock IS ?3`,
      ).bind(p.id, theirs, p.base),
    ]);
    // another run was faster
    if (!done.meta.changes) return false;
  }
  if (stock !== theirs) {
    const r = await call(env, `/products/${p.id.slice(1)}`, stock);
    if (!r.ok) throw failed(r);
    await env.DB.prepare("UPDATE shopier SET stock = ? WHERE product_id = ? AND stock = ?")
      .bind(stock, p.id, theirs)
      .run();
  }
  return stock !== p.stock;
}

/**
 * Compares stock with Shopier and carries a sale on one side over to the other. With `ids`: only those
 * pieces. Without (worker.mjs, every five minutes): all of them, and what is new on Shopier comes to the site.
 */
export async function syncShopier(env: Shopier, ids?: string[]) {
  const done = { changed: 0, added: 0, failed: 0 };
  // a try on this computer must not sell out real pieces
  if (!env.SHOPIER_TOKEN || process.env.NODE_ENV === "development") return done;
  // read before Shopier is asked: a sale in between is then seen as a difference, never lost
  const { results } = await env.DB.prepare(
    `SELECT p.id, p.stock, s.stock base, EXISTS (SELECT 1 FROM order_items i JOIN orders o
       ON o.id = i.order_id WHERE i.product_id = p.id AND o.status = 'pending') held
     FROM products p LEFT JOIN shopier s ON s.product_id = p.id`,
  ).all<Row>();
  const ours = results.filter((p) => /^s\d+$/.test(p.id) && (!ids || ids.includes(p.id)));
  const attempt = async (id: string, job: () => Promise<unknown>) => {
    try {
      await job();
    } catch (e) {
      done.failed++;
      console.error("shopier", id, e);
    }
  };

  const items = ids
    ? (await Promise.all(ours.map((p) => one(env, p.id)))).filter((x) => x !== null)
    : await everything(env);
  const theirs = new Map(items.map((x) => [`s${x.id}`, x]));
  const gone = ours.filter((p) => !theirs.has(p.id) && p.base !== GONE && !p.held);
  if (gone.length > GONE_AT_ONCE)
    throw new Error(`${gone.length} pieces are missing on Shopier at once, nothing was changed`);

  for (const p of ours) {
    const x = theirs.get(p.id);
    if (x && Number.isInteger(x.stockQuantity) && x.stockQuantity >= 0)
      await attempt(p.id, async () => {
        if (await settle(env, p, x.stockQuantity)) done.changed++;
      });
  }
  for (const p of gone)
    await attempt(p.id, async () => {
      // the list can skip a piece when another one is deleted while it is read
      if (!ids && (await one(env, p.id))) return;
      await env.DB.batch([
        env.DB.prepare("UPDATE products SET stock = 0 WHERE id = ?").bind(p.id),
        env.DB.prepare("INSERT OR REPLACE INTO shopier VALUES (?, ?)").bind(p.id, GONE),
      ]);
      if (p.stock) done.changed++;
    });

  if (!ids) {
    const seen = await env.DB.prepare("SELECT product_id FROM shopier").all<{
      product_id: string;
    }>();
    const old = new Set([...results.map((p) => p.id), ...seen.results.map((r) => r.product_id)]);
    const fresh = items
      .filter(
        (x) =>
          !old.has(`s${x.id}`) &&
          x.stockQuantity > 0 &&
          x.type === "physical" &&
          x.priceData.currency === "TRY" &&
          !x.customListing &&
          x.media?.length,
      )
      .toSorted((a, b) => Number(a.id) - Number(b.id))
      .slice(0, NEW_AT_ONCE);
    if (fresh.length) {
      const rows = await env.DB.prepare("SELECT slug FROM products").all<{ slug: string }>();
      const slugs = new Set(rows.results.map((r) => r.slug));
      const categories = (await readParts(env)).categories.map((c) => c.id);
      for (const x of fresh)
        await attempt(x.id, async () => {
          await add(env, x, slugs, categories);
          done.added++;
        });
    }
  }
  if (done.changed || done.added) await refreshPages(env);
  return done;
}

/** What revalidatePath("/", "layout") does, for code that runs outside a request of the site. */
const refreshPages = (env: Pick<Env, "DB">) =>
  env.DB.prepare(
    "UPDATE revalidations SET revalidatedAt = ?1, stale = ?1 WHERE tag LIKE '%/_N_T_/layout'",
  )
    .bind(Date.now())
    .run();
