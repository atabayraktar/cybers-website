import type { Product } from "@/lib/api/types";

/** Products that came from Shopier have the id "s" + Shopier's own number; others open the store. */
export function shopierUrl(p: Pick<Product, "id" | "shopierId">, store: string) {
  const id = p.shopierId ?? /^s(\d+)$/.exec(p.id)?.[1];
  return id ? `https://www.shopier.com/${id}` : store;
}
