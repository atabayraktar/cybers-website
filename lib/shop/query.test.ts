import { describe, expect, it } from "vitest";
import { categories } from "@/lib/content";
import rows from "@/content/products.json";
import type { Product } from "@/lib/api/types";
import { filterProducts, parseQuery, toggleSlug } from "./query";

const products = rows as Product[];
const run = (sp: Record<string, string>, favs: string[] = []) =>
  filterProducts(products, parseQuery(sp), favs, categories);

describe("shop query", () => {
  it("parses and ignores junk", () => {
    expect(parseQuery({ sirala: "x", stok: "y", min: "abc" })).toMatchObject({
      sirala: "yeni",
      stok: undefined,
      min: undefined,
    });
    expect(parseQuery({ favoriler: "1" }).favoriler).toBe(true);
  });
  it("filters by category and stock", () => {
    expect(run({ kategori: "slugs" }).every((p) => p.categoryId === "slugs")).toBe(true);
    const two = run({ kategori: "slugs,bardak" });
    expect(new Set(two.map((p) => p.categoryId)).size).toBe(2);
    expect(two.length).toBe(run({ kategori: "slugs" }).length + run({ kategori: "bardak" }).length);
    expect(run({ stok: "tukendi" }).every((p) => p.stock === 0)).toBe(true);
    expect(run({ stok: "stokta" }).every((p) => p.stock > 0)).toBe(true);
  });
  it("filters price range and sorts", () => {
    const r = run({ min: "500", max: "600", sirala: "fiyat-artan" });
    expect(r.every((p) => p.price >= 500 && p.price <= 600)).toBe(true);
    for (const part of [r.filter((p) => p.stock > 0), r.filter((p) => p.stock === 0)]) {
      const prices = part.map((p) => p.price);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    }
    const d = run({ sirala: "fiyat-azalan", stok: "stokta" });
    expect(d[0].price).toBeGreaterThanOrEqual(d[d.length - 1].price);
  });
  it("lists what can be bought before the sold pieces", () => {
    for (const sirala of ["yeni", "eski", "fiyat-artan"]) {
      const open = run({ sirala }).map((p) => p.stock > 0);
      expect(open.lastIndexOf(true)).toBeLessThan(open.indexOf(false));
    }
  });
  it("shows only favorites", () => {
    expect(run({ favoriler: "1" }, [products[2].id]).map((p) => p.id)).toEqual([products[2].id]);
    expect(run({ favoriler: "1" })).toEqual([]);
  });
});

it("toggles a category in and out of the selection", () => {
  expect(toggleSlug(["bardak"], "kupa")).toEqual(["bardak", "kupa"]);
  expect(toggleSlug(["bardak", "kupa"], "bardak")).toEqual(["kupa"]);
});
