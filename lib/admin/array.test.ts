import { describe, expect, it } from "vitest";
import { moveItem, slugify } from "./array";

describe("admin helpers", () => {
  it("moves items and ignores out of range", () => {
    expect(moveItem([1, 2, 3], 0, 1)).toEqual([2, 1, 3]);
    expect(moveItem([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
  });
  it("slugifies Turkish names", () => {
    expect(slugify('"Wrinkled" Bardak Şişe')).toBe("wrinkled-bardak-sise");
  });
});
