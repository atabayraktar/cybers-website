import { SOCIALS } from "@/lib/site";

const STORE = SOCIALS.find((s) => s.label === "Shopier")!.href;

/** Products that came from Shopier have the id "s" + Shopier's own number; others open the store. */
export function shopierUrl(productId: string) {
  const id = /^s(\d+)$/.exec(productId)?.[1];
  return id ? `https://www.shopier.com/${id}` : STORE;
}
