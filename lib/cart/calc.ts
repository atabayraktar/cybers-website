import { site } from "@/lib/content";

export const FREE_SHIPPING_THRESHOLD = site.shipping.freeFrom;
export const STANDARD_SHIPPING = site.shipping.standard;

export const subtotal = (prices: number[]) => prices.reduce((a, b) => a + b, 0);
export const isFreeShipping = (sub: number) => sub >= FREE_SHIPPING_THRESHOLD;
export const freeShippingRemaining = (sub: number) => Math.max(0, FREE_SHIPPING_THRESHOLD - sub);
export const shippingFee = (sub: number) =>
  sub === 0 || isFreeShipping(sub) ? 0 : STANDARD_SHIPPING;
export const formatTL = (n: number) => `${n.toLocaleString("tr-TR")} TL`;

export const EXPRESS_SHIPPING = site.shipping.express;
export type DeliveryMethod = "standard" | "express";
export const deliveryFee = (sub: number, method: DeliveryMethod) =>
  sub === 0 ? 0 : method === "express" ? EXPRESS_SHIPPING : shippingFee(sub);
