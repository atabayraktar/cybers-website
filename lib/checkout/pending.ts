import type { DeliveryMethod } from "@/lib/cart/calc";
import type { AddressInput } from "./validate";

/**
 * The checkout the shopper left for iyzico's form. Kept in sessionStorage so the result page can
 * turn it into an order after iyzico redirects back. No card data is ever stored.
 */
export type Pending = { basketId: string; ids: string[]; address: AddressInput; method: DeliveryMethod };

const KEY = "cybers-pending-checkout";

export const savePending = (p: Pending) => sessionStorage.setItem(KEY, JSON.stringify(p));
export function readPending(): Pending | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}
export const clearPending = () => sessionStorage.removeItem(KEY);
