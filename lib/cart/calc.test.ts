import { describe, expect, it } from "vitest";
import {
  FREE_SHIPPING_THRESHOLD as T,
  STANDARD_SHIPPING,
  freeShippingRemaining,
  shippingFee,
  subtotal,
  total,
} from "./calc";

describe("cart calc", () => {
  it("sums prices", () => expect(subtotal([500, 550])).toBe(1050));
  it("charges shipping below the threshold, free at and above it", () => {
    expect(shippingFee(T - 1)).toBe(STANDARD_SHIPPING);
    expect(shippingFee(T)).toBe(0);
    expect(shippingFee(T + 1)).toBe(0);
    expect(shippingFee(0)).toBe(0);
  });
  it("computes remaining and total", () => {
    expect(freeShippingRemaining(1000)).toBe(T - 1000);
    expect(freeShippingRemaining(T + 50)).toBe(0);
    expect(total(1000)).toBe(1000 + STANDARD_SHIPPING);
  });
});
