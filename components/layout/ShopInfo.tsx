"use client";
import { createContext, use } from "react";
import type { Discount, Shipping } from "@/lib/cart/calc";

/** The few settings of the owner that browser code needs. */
export type Info = {
  shipping: Shipping;
  discount: Discount;
  deliveryTime: string;
  shopier: string;
};
const Context = createContext<Info>({
  shipping: { freeFrom: 0, standard: 0 },
  discount: { from: 0, percent: 0 },
  deliveryTime: "",
  shopier: "",
});
export const useShopInfo = () => use(Context);
export const ShopInfo = ({ info, children }: { info: Info; children: React.ReactNode }) => (
  <Context value={info}>{children}</Context>
);
