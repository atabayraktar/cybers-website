import type { SiteData } from "@/lib/api/types";

export type Shipping = SiteData["shipping"];
export type Discount = SiteData["discount"];

export const subtotal = (prices: number[]) => prices.reduce((a, b) => a + b, 0);
export const freeShippingRemaining = (sub: number, s: Shipping) => Math.max(0, s.freeFrom - sub);
export const shippingFee = (sub: number, s: Shipping) =>
  sub === 0 || sub >= s.freeFrom ? 0 : s.standard;
/**
 * The one place where a cart is added up, for the cart, the checkout and the server. The free shipping
 * limit looks at the price before the discount, so a third piece never brings the shipping fee back.
 */
export function cartTotal(prices: number[], shop: { shipping: Shipping; discount: Discount }) {
  const sub = subtotal(prices);
  const { from, percent } = shop.discount;
  const discount = prices.length >= from ? Math.round((sub * percent) / 100) : 0;
  const fee = shippingFee(sub, shop.shipping);
  return { sub, discount, fee, total: sub - discount + fee };
}
export const formatTL = (n: number) => `${n.toLocaleString("tr-TR")} TL`;
