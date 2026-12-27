import type { Category, Product } from "@/lib/api/types";

export const SORTS = ["yeni", "eski", "fiyat-artan", "fiyat-azalan"] as const;
export type SortKey = (typeof SORTS)[number];
export type ShopQuery = {
  /** Category slugs, empty = all. In the URL: ?kategori=bardak,kupa */
  kategori: string[];
  stok?: "stokta" | "tukendi";
  min?: number;
  max?: number;
  sirala: SortKey;
  favoriler: boolean;
};

const num = (v?: string) =>
  v && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : undefined;

export function parseQuery(sp: Record<string, string | undefined>): ShopQuery {
  return {
    kategori: sp.kategori?.split(",").filter(Boolean) ?? [],
    stok: sp.stok === "stokta" || sp.stok === "tukendi" ? sp.stok : undefined,
    min: num(sp.min),
    max: num(sp.max),
    sirala: (SORTS as readonly string[]).includes(sp.sirala ?? "")
      ? (sp.sirala as SortKey)
      : "yeni",
    favoriler: sp.favoriler === "1",
  };
}

/** Adds the slug to the selection, or takes it out. */
export const toggleSlug = (slugs: string[], slug: string) =>
  slugs.includes(slug) ? slugs.filter((s) => s !== slug) : [...slugs, slug];

export function filterProducts(
  products: Product[],
  q: ShopQuery,
  favIds: string[],
  categories: Category[],
): Product[] {
  const catIds = categories.filter((c) => q.kategori.includes(c.slug)).map((c) => c.id);
  const list = products.filter(
    (p) =>
      (q.kategori.length === 0 || catIds.includes(p.categoryId)) &&
      (q.stok !== "stokta" || p.stock > 0) &&
      (q.stok !== "tukendi" || p.stock === 0) &&
      (q.min === undefined || p.price >= q.min) &&
      (q.max === undefined || p.price <= q.max) &&
      (!q.favoriler || favIds.includes(p.id)),
  );
  const by: Record<SortKey, (a: Product, b: Product) => number> = {
    yeni: (a, b) => b.createdAt.localeCompare(a.createdAt),
    eski: (a, b) => a.createdAt.localeCompare(b.createdAt),
    "fiyat-artan": (a, b) => a.price - b.price,
    "fiyat-azalan": (a, b) => b.price - a.price,
  };
  // what can be bought comes first, sold pieces after it
  return list.sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || by[q.sirala](a, b));
}
