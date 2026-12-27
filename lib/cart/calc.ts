import type { SiteData } from "@/lib/api/types";

export type Shipping = SiteData["shipping"];

export const subtotal = (prices: number[]) => prices.reduce((a, b) => a + b, 0);
export const freeShippingRemaining = (sub: number, s: Shipping) => Math.max(0, s.freeFrom - sub);
export const shippingFee = (sub: number, s: Shipping) =>
  sub === 0 || sub >= s.freeFrom ? 0 : s.standard;
export const formatTL = (n: number) => `${n.toLocaleString("tr-TR")} TL`;
