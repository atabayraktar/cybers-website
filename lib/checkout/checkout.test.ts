import { describe, expect, it } from "vitest";
import { validateAddress, emptyAddress } from "./validate";

describe("checkout rules", () => {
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
      }),
    ).toEqual({});
  });
});
