import { describe, expect, it } from "vitest";
import { api } from "..";
import { MAX_DELAY, MIN_DELAY } from "./mockApi";

describe("mock api", () => {
  it("resolves within the simulated delay", async () => {
    const t = performance.now();
    const list = await api.getProducts();
    const dt = performance.now() - t;
    expect(dt).toBeGreaterThanOrEqual(MIN_DELAY - 5);
    expect(dt).toBeLessThan(MAX_DELAY + 100);
    expect(list.length).toBeGreaterThan(0);
  });
  it("has >= 24 products, >= 3 sold out, unique slugs, valid categories", async () => {
    const [products, cats] = await Promise.all([api.getProducts(), api.getCategories()]);
    expect(products.length).toBeGreaterThanOrEqual(24);
    expect(products.filter((p) => p.stock === 0).length).toBeGreaterThanOrEqual(3);
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
    const ids = new Set(cats.map((c) => c.id));
    products.forEach((p) => expect(ids.has(p.categoryId)).toBe(true));
  });
  it("returns typed content, events, orders", async () => {
    const [c, e, o] = await Promise.all([api.getContent(), api.getEvents(), api.getOrders()]);
    expect(c.showcaseProductIds).toHaveLength(4);
    expect(c.infoBar.length).toBeGreaterThan(0);
    expect(e.length).toBeGreaterThan(0);
    expect(o[0].statusHistory.length).toBeGreaterThan(0);
  });
});
