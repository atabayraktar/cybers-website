import { describe, expect, it } from "vitest";
import { freeShippingRemaining, shippingFee, subtotal } from "./calc";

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
  it("computes what is left for free shipping", () => {
    expect(freeShippingRemaining(1000, s)).toBe(T - 1000);
    expect(freeShippingRemaining(T + 50, s)).toBe(0);
  });
});
