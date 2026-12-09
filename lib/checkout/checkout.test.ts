import { describe, expect, it } from "vitest";
import { deliveryFee } from "@/lib/cart/calc";
import { detectBrand, toRetained, validateCard } from "./card";
import { validateAddress, emptyAddress } from "./validate";

describe("card retention (G13)", () => {
  const input = {
    number: "4111 1111 1111 1234",
    holder: "Ada Lovelace",
    expiry: "12/29",
    cvc: "123",
  };
  it("keeps only brand, last4 and holder", () => {
    const kept = toRetained(input);
    expect(Object.keys(kept).sort()).toEqual(["brand", "holder", "last4"]);
    const json = JSON.stringify(kept);
    expect(json).not.toContain("4111");
    expect(json).not.toContain('123"');
    expect(kept.last4).toBe("1234");
  });
  it("detects brands and validates", () => {
    expect(detectBrand("5555 0000")).toBe("mastercard");
    expect(detectBrand("3400")).toBe("amex");
    expect(validateCard(input)).toEqual({});
    expect(
      Object.keys(validateCard({ number: "1", holder: "", expiry: "", cvc: "" })),
    ).toHaveLength(4);
  });
});

describe("checkout rules", () => {
  it("standard shipping is free from 1500 TL, express never", () => {
    expect(deliveryFee(1500, "standard")).toBe(0);
    expect(deliveryFee(500, "standard")).toBe(90);
    expect(deliveryFee(1500, "express")).toBe(190);
  });
  it("validates addresses in Turkish", () => {
    expect(validateAddress(emptyAddress).fullName).toMatch(/gerekli/);
    expect(
      validateAddress({
        ...emptyAddress,
        fullName: "Ada Lovelace",
        email: "a@b.co",
        phone: "5551234567",
        city: "İstanbul",
        district: "Kadıköy",
        line: "Moda Cad. No 4",
        postalCode: "34710",
      }),
    ).toEqual({});
  });
});
