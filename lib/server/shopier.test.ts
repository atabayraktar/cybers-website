// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Env } from "./env";
import { markPaid, placeOrder, release } from "./orders";
import { categoryOf, syncShopier, textOf } from "./shopier";
import { fakeEnv } from "./testEnv";

let env: Env;
/** Shopier's side: stock by number. */
let store: Map<string, number>;
let puts: string[];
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
});
const stock = async (id: string) =>
  (await env.DB.prepare("SELECT stock FROM products WHERE id = ?").bind(id).first<{
    stock: number;
  }>())!.stock;
const product = (id: string, n: number) =>
  env.DB.prepare("INSERT INTO products VALUES (?1, ?1, 500, ?2, 1, '2026-01-01', ?3)")
    .bind(id, n, JSON.stringify({ id, name: id, images: [] }))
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
    PHOTOS: { put: async () => {} },
  }) as unknown as Env;
  store = new Map([["1", 1]]);
  puts = [];
  down = false;
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (url.startsWith("https://cdn.")) return new Response("photo");
    if (down) return new Response(null, { status: 500 });
    const id = /products\/(\d+)$/.exec(url)?.[1];
    if (!id)
      return Response.json([...store.keys()].map(item), {
        headers: { "shopier-pagination-total-pages": "1" },
      });
    if (!store.has(id)) return new Response(null, { status: 404 });
    if (init.method === "PUT") {
      const n = JSON.parse(init.body as string).stockQuantity;
      puts.push(`${id}=${n}`);
      store.set(id, n);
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

it("sells out what was taken off Shopier once; the owner may put it back", async () => {
  await syncShopier(env);
  store.delete("1");
  await syncShopier(env);
  expect(await stock("s1")).toBe(0);
  await env.DB.prepare("UPDATE products SET stock = 1").run();
  await syncShopier(env);
  expect(await stock("s1")).toBe(1);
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

it("reads names and texts the way the owners write them", () => {
  const ours = ["bardak", "kupa", "kase", "charm", "slugs", "kulluk", "sus"];
  expect(categoryOf('"Slug"', ["Süs"], ours)).toBe("slugs");
  expect(categoryOf('"Sheep"', ["Kase / Mama Kabı"], ours)).toBe("kase");
  expect(categoryOf('"Reindeer" Magnet', ["Magnet"], ours)).toBe("sus");
  expect(
    textOf("<br />İp Dahil Uzunluk: 12 cm<br />Polimer Kil'den yapılmıştır.<br />tüm ürünler"),
  ).toEqual({ sizeText: "İp dahil uzunluk: 12 cm", description: "Polimer kilden yapılmıştır." });
});
