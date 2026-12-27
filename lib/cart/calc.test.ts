import { describe, expect, it } from "vitest";
import { cartTotal, freeShippingRemaining, shippingFee, subtotal } from "./calc";

const T = 2500;
const s = { freeFrom: T, standard: 90 };

describe("cart calc", () => {
  it("sums prices", () => expect(subtotal([500, 550])).toBe(1050));
  it("charges shipping below the threshold, free at and above it", () => {
    expect(shippingFee(T - 1, s)).toBe(90);
    expect(shippingFee(T, s)).toBe(0);
    expect(shippingFee(T + 1, s)).toBe(0);
    expect(shippingFee(0, s)).toBe(0);
  });
  it("takes the discount off from the third piece on", () => {
    const shop = { shipping: s, discount: { from: 3, percent: 15 } };
    expect(cartTotal([250, 250], shop)).toEqual({ sub: 500, discount: 0, fee: 90, total: 590 });
    expect(cartTotal([250, 250, 350], shop)).toEqual({
      sub: 850,
      discount: 128,
      fee: 90,
      total: 812,
    });
    // free shipping reached before the discount stays
    expect(cartTotal([1000, 1000, 600], shop).total).toBe(2210);
    expect(cartTotal([100, 100, 100], { ...shop, discount: { from: 3, percent: 0 } }).total).toBe(
      390,
    );
  });
  it("computes what is left for free shipping", () => {
    expect(freeShippingRemaining(1000, s)).toBe(T - 1000);
    expect(freeShippingRemaining(T + 50, s)).toBe(0);
  });
});
