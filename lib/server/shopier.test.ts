// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Env } from "./env";
import { markPaid, placeOrder, release } from "./orders";
import { categoryOf, htmlOf, syncShopier, textOf } from "./shopier";
import { fakeEnv } from "./testEnv";

let env: Env;
/** Shopier's side: stock by number. */
let store: Map<string, number>;
let puts: string[];
let texts: Map<string, Record<string, unknown>>;
let posts: Record<string, unknown>[];
let lost: boolean;
let sent: Record<string, unknown>[];
let down: boolean;

const item = (id: string) => ({
  id,
  title: '"Ada" Kupa',
  description: "Çap: 8 cm<br />Not.<br />tüm ürünler el yapımıdır",
  type: "physical",
  dateCreated: "2026-12-31T17:08:33+0300",
  media: [{ url: "https://cdn.shopier.app/a.jpeg", placement: 1 }],
  priceData: { currency: "TRY", price: "250.00", discountedPrice: "250.00" },
  stockQuantity: store.get(id),
  categories: [{ title: "Bardak" }],
  ...texts.get(id),
});
const stock = async (id: string) =>
  (await env.DB.prepare("SELECT stock FROM products WHERE id = ?").bind(id).first<{
    stock: number;
  }>())!.stock;
const product = (id: string, n: number) =>
  env.DB.prepare("INSERT INTO products VALUES (?1, ?1, 500, ?2, 1, '2026-01-01', ?3)")
    .bind(
      id,
      n,
      JSON.stringify({ id, slug: id, name: id, sizeText: "", description: "", images: [] }),
    )
    .run();
const order = () =>
  placeOrder(env, null, {
    ids: ["s1"],
    visitor: "x".repeat(24),
    address: {
      fullName: "Ada Lovelace",
      email: "ada@x.com",
      phone: "0555 123 45 67",
      city: "İstanbul",
      district: "Kadıköy",
      line: "Deneme Sokak No 1",
    },
  });

beforeEach(async () => {
  const image = {
    transform: () => image,
    output: async (o: { format: string }) => ({
      response: () => new Response(new Uint8Array(o.format === "rgba" ? 200 * 200 * 4 : 1)),
    }),
  };
  env = Object.assign(fakeEnv().env, {
    SHOPIER_TOKEN: "test",
    IMAGES: { input: () => image },
    ASSETS: { fetch: async () => new Response("photo") },
    PHOTOS: { put: async () => {}, get: async () => new ArrayBuffer(1) },
  }) as unknown as Env;
  store = new Map([["1", 1]]);
  puts = [];
  texts = new Map();
  posts = [];
  lost = false;
  sent = [];
  down = false;
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (url.startsWith("https://cdn.")) return new Response("photo");
    if (down) return new Response(null, { status: 500 });
    if (url.includes("/categories"))
      return Response.json([
        { id: "k", title: "Bardak" },
        { id: "Charm", title: "Charm" },
      ]);
    if (init.method === "POST") {
      const b = JSON.parse(init.body as string);
      posts.push(b);
      store.set("900", b.stockQuantity);
      texts.set("900", { title: b.title, description: b.description, priceData: b.priceData });
      return lost ? new Response(null, { status: 502 }) : Response.json(item("900"));
    }
    const id = /products\/(\d+)$/.exec(url)?.[1];
    if (!id)
      return Response.json([...store.keys()].map(item), {
        headers: { "shopier-pagination-total-pages": "1" },
      });
    if (!store.has(id)) return new Response(null, { status: 404 });
    if (init.method === "DELETE") {
      store.delete(id);
      return new Response(null);
    }
    if (init.method === "PUT") {
      const { stockQuantity: n, ...rest } = JSON.parse(init.body as string);
      // Shopier keeps a copy under its own address, and names the category
      if (rest.media)
        rest.media = rest.media.map((m: { placement: number }) => ({
          url: `https://cdn.shopier.app/new-${m.placement}.jpg`,
          placement: m.placement,
        }));
      if (rest.categories) rest.categories = [{ title: rest.categories[0].categoryId }];
      sent.push(rest);
      if (n !== undefined) {
        puts.push(`${id}=${n}`);
        store.set(id, n);
      }
      texts.set(id, { ...texts.get(id), ...rest });
    }
    return Response.json(item(id));
  });
  await product("s1", 1);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("goes by Shopier the first time, and writes nothing there", async () => {
  store.set("1", 0);
  expect(await syncShopier(env)).toMatchObject({ changed: 1 });
  expect(await stock("s1")).toBe(0);
  expect(puts).toEqual([]);
});

it("carries a sale on Shopier to the site", async () => {
  await syncShopier(env);
  store.set("1", 0);
  await syncShopier(env);
  expect(await stock("s1")).toBe(0);
  expect(puts).toEqual([]);
});

it("holds a piece on Shopier while it is paid for here, and gives it back", async () => {
  await syncShopier(env);
  const o = await order();
  await syncShopier(env, ["s1"]);
  expect(store.get("1")).toBe(0);
  await release(env, o.id);
  await syncShopier(env);
  expect(store.get("1")).toBe(1);
  expect(await stock("s1")).toBe(1);
  await syncShopier(env);
  expect(puts).toEqual(["1=0", "1=1"]);
});

it("does not bring a piece back that was sold on Shopier during a payment that failed", async () => {
  await syncShopier(env);
  const o = await order();
  store.set("1", 0);
  await syncShopier(env);
  await release(env, o.id);
  await syncShopier(env);
  expect(await stock("s1")).toBe(0);
  expect(store.get("1")).toBe(0);
});

it("keeps a paid piece sold on both sides", async () => {
  await syncShopier(env);
  const o = await order();
  await markPaid(env, o.id, { paymentId: "p", amount: o.total });
  await syncShopier(env);
  await syncShopier(env);
  expect([await stock("s1"), store.get("1")]).toEqual([0, 0]);
});

it("changes nothing when Shopier is down, and catches up later", async () => {
  await syncShopier(env);
  await env.DB.prepare("UPDATE products SET stock = 0").run();
  down = true;
  await expect(syncShopier(env)).rejects.toThrow("500");
  down = false;
  await syncShopier(env);
  expect(store.get("1")).toBe(0);
});

it("deletes here what was deleted on Shopier", async () => {
  await syncShopier(env);
  store.delete("1");
  expect(await syncShopier(env)).toMatchObject({ deleted: 1 });
  expect(await env.DB.prepare("SELECT id FROM products").first()).toBeNull();
});

it("deletes on Shopier what was deleted in the panel", async () => {
  await syncShopier(env);
  await env.DB.prepare("DELETE FROM products").run();
  expect(await syncShopier(env)).toMatchObject({ deleted: 1, added: 0 });
  expect(store.has("1")).toBe(false);
  expect(await syncShopier(env)).toMatchObject({ deleted: 0, added: 0 });
});

it("does not empty the store when the database here is empty", async () => {
  for (let i = 100; i < 131; i++) {
    store.set(String(i), 1);
    await product(`s${i}`, 1);
  }
  await syncShopier(env);
  await env.DB.prepare("DELETE FROM products").run();
  await expect(syncShopier(env)).rejects.toThrow("nothing was deleted");
  expect(store.size).toBe(32);
});

it("only sells out a piece that was gone before the first comparison", async () => {
  store.delete("1");
  await syncShopier(env);
  await syncShopier(env);
  expect(await stock("s1")).toBe(0);
});

it("lets one full comparison run at a time", async () => {
  store.set("1", 0);
  await env.DB.prepare("INSERT INTO locks VALUES ('shopier', ?)")
    .bind(Date.now() + 1e5)
    .run();
  await syncShopier(env);
  expect(await stock("s1")).toBe(1);
  await env.DB.prepare("UPDATE locks SET until = 1").run();
  await syncShopier(env);
  expect(await stock("s1")).toBe(0);
});

it("touches nothing when half the store is missing", async () => {
  for (let i = 100; i < 131; i++) await product(`s${i}`, 1);
  await expect(syncShopier(env)).rejects.toThrow("missing");
  expect(await stock("s100")).toBe(1);
});

it("brings a new piece with its texts and photos, and not again once the owner deleted it", async () => {
  store.set("2", 1);
  store.set("3", 0);
  expect(await syncShopier(env)).toMatchObject({ added: 1, failed: 0 });
  const row = (await env.DB.prepare("SELECT data FROM products WHERE id = 's2'").first<{
    data: string;
  }>())!;
  expect(JSON.parse(row.data)).toMatchObject({
    slug: "ada-kupa",
    categoryId: "kupa",
    price: 250,
    sizeText: "Çap: 8 cm",
    description: "Not.",
    createdAt: "2026-12-31T14:08:33.000Z",
    images: [{ src: expect.stringMatching(/^\/foto\/ada-kupa-/), bg: "#000000" }],
  });
  await env.DB.prepare("DELETE FROM products WHERE id = 's2'").run();
  expect(await syncShopier(env)).toMatchObject({ added: 0 });
});

const data = async (id: string) => {
  const r = (await env.DB.prepare("SELECT data, price FROM products WHERE id = ?").bind(id).first<{
    data: string;
    price: number;
  }>())!;
  return { ...JSON.parse(r.data), price: r.price };
};
const edit = async (id: string, p: Record<string, unknown>) => {
  const d = { ...(await data(id)), ...p };
  await env.DB.prepare("UPDATE products SET data = ?, price = ? WHERE id = ?")
    .bind(JSON.stringify(d), d.price, id)
    .run();
};

it("carries name, price and texts over, whichever side changed them", async () => {
  await syncShopier(env);
  expect(await data("s1")).toMatchObject({ name: '"Ada" Kupa', price: 250, sizeText: "Çap: 8 cm" });
  expect(texts.size).toBe(0);

  await edit("s1", { price: 300, description: "Yeni <not> & iki" });
  await syncShopier(env, ["s1"]);
  expect(texts.get("1")).toMatchObject({ priceData: { price: "300" } });
  expect(textOf(item("1").description)).toEqual({
    sizeText: "Çap: 8 cm",
    description: "Yeni <not> & iki",
  });

  texts.set("1", { ...texts.get("1"), title: "Yeni Ad" });
  await syncShopier(env);
  expect(await data("s1")).toMatchObject({ name: "Yeni Ad", price: 300 });
  const before = JSON.stringify([...texts]);
  expect(await syncShopier(env)).toEqual({ changed: 0, added: 0, sent: 0, deleted: 0, failed: 0 });
  expect(JSON.stringify([...texts])).toBe(before);
});

it("carries photos and category over, whichever side changed them", async () => {
  await edit("s1", {
    categoryId: "kupa",
    images: [{ src: "/products/ada/foto-1.webp", alt: "", transparent: false }],
  });
  await syncShopier(env);
  expect(sent).toEqual([]);

  const images = [{ src: "/foto/yeni-1.webp", alt: "", transparent: false }];
  await edit("s1", { images, categoryId: "charm" });
  await syncShopier(env, ["s1"]);
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({ categories: [{ title: "Charm" }], media: [{ placement: 1 }] });
  await syncShopier(env);
  expect(sent).toHaveLength(1);
  expect(await data("s1")).toMatchObject({ images, categoryId: "charm" });

  texts.set("1", {
    ...texts.get("1"),
    categories: [{ title: "Bardak" }],
    media: [1, 2].map((n) => ({ url: `https://cdn.shopier.app/b${n}.jpg`, placement: n })),
  });
  await syncShopier(env);
  const now = await data("s1");
  expect(now.categoryId).toBe("kupa");
  expect(now.images).toHaveLength(2);
  expect(now.images[0].src).toMatch(/^\/foto\/s1-/);
  await syncShopier(env);
  expect(sent).toHaveLength(1);
});

const fromPanel = async () => {
  await product("pabc", 1);
  const images = [{ src: "/foto/mavi-1.webp", alt: "", transparent: false }];
  await edit("pabc", { name: "Mavi Kupa", categoryId: "kupa", sizeText: "Çap: 9 cm", images });
};

it("adds a piece from the panel to Shopier once, and then keeps it the same", async () => {
  await fromPanel();
  expect(await syncShopier(env)).toMatchObject({ sent: 1, added: 0, failed: 0 });
  expect(posts[0]).toMatchObject({
    title: "Mavi Kupa",
    stockQuantity: 1,
    priceData: { price: "500" },
    categories: [{ categoryId: "k" }],
    media: [{ url: expect.stringMatching(/\/foto\/mavi-1-tam\.jpg$/), placement: 1 }],
  });
  expect(await syncShopier(env)).toMatchObject({ sent: 0, added: 0, changed: 0 });
  store.set("900", 0);
  await syncShopier(env);
  expect(await stock("pabc")).toBe(0);
  expect(posts).toHaveLength(1);
});

it("does not add it twice when Shopier's answer got lost", async () => {
  await fromPanel();
  lost = true;
  expect(await syncShopier(env)).toMatchObject({ sent: 0, failed: 1 });
  lost = false;
  expect(await syncShopier(env)).toMatchObject({ sent: 1, added: 0 });
  expect(await syncShopier(env)).toMatchObject({ sent: 0, added: 0 });
  expect(posts).toHaveLength(1);
});

it("writes texts line by line and keeps the lines every listing ends with", () => {
  expect(
    htmlOf({ sizeText: "A: 1 cm · B: 2 cm", description: "x" }, "eski<br />Tüm ürünler z"),
  ).toBe(
    "<div>A: 1 cm</div>\n<div>B: 2 cm</div>\n<div>x</div>\n<div>&nbsp;</div>\n<div>Tüm ürünler z</div>",
  );
});

it("reads names and texts the way the owners write them", () => {
  const ours = ["bardak", "kupa", "kase", "charm", "slugs", "kulluk", "sus"];
  expect(categoryOf('"Slug"', ["Süs"], ours)).toBe("slugs");
  expect(categoryOf('"Sheep"', ["Kase / Mama Kabı"], ours)).toBe("kase");
  expect(categoryOf('"Reindeer" Magnet', ["Magnet"], ours)).toBe("sus");
  expect(
    textOf("<br />İp Dahil Uzunluk: 12 cm<br />Polimer Kil'den yapılmıştır.<br />tüm ürünler"),
  ).toEqual({ sizeText: "İp dahil uzunluk: 12 cm", description: "Polimer kilden yapılmıştır." });
});
