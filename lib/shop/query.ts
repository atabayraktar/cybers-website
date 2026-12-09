import type { Category, Product } from "@/lib/api/types";

export const SORTS = ["yeni", "eski", "fiyat-artan", "fiyat-azalan"] as const;
export type SortKey = (typeof SORTS)[number];
export type ShopQuery = {
  kategori?: string;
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
    kategori: sp.kategori || undefined,
    stok: sp.stok === "stokta" || sp.stok === "tukendi" ? sp.stok : undefined,
    min: num(sp.min),
    max: num(sp.max),
    sirala: (SORTS as readonly string[]).includes(sp.sirala ?? "")
      ? (sp.sirala as SortKey)
      : "yeni",
    favoriler: sp.favoriler === "1",
  };
}

export function filterProducts(
  products: Product[],
  q: ShopQuery,
  favIds: string[],
  categories: Category[],
): Product[] {
  const catId = q.kategori ? categories.find((c) => c.slug === q.kategori)?.id : undefined;
  const list = products.filter(
    (p) =>
      (!q.kategori || p.categoryId === catId) &&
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
  return list.sort(by[q.sirala]);
}
