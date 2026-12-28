import { describe, expect, it } from "vitest";
import { hoverSlot, pickSlot, pickSlots, productSlot, SLOT } from "./slots";

describe("slots", () => {
  it("pickSlot skips avoided slots and wraps", () => {
    expect(pickSlot(3, [])).toBe(3);
    expect(pickSlot(3, [3, 4])).toBe(5);
    expect(pickSlot(19, [19, 0])).toBe(1);
    expect(pickSlot(15, [15, 0], 16)).toBe(1);
  });
  it("pickSlots never repeats a neighbour or an avoided slot", () => {
    for (const step of [0, 1, 5, 16]) {
      const s = pickSlots(12, { start: 4, step, avoid: [3, 4, 5] });
      s.forEach((v, i) => {
        expect([3, 4, 5]).not.toContain(v);
        if (i) expect(v).not.toBe(s[i - 1]);
      });
    }
  });
  it("pickSlots gives different colours to a short row", () => {
    expect(new Set(pickSlots(12, { start: 2 })).size).toBe(12);
  });
  it("productSlot is stable, in range and never the showcase slot", () => {
    for (let i = 1; i <= 60; i++) {
      const s = productSlot(`p${i}`);
      expect(s).toBe(productSlot(`p${i}`));
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThan(16);
      expect(s).not.toBe(SLOT.showcase);
    }
    expect(productSlot("abc")).toBeGreaterThanOrEqual(0);
  });
  it("hoverSlot differs from rest and avoided slots", () => {
    for (let s = 0; s < 20; s++) {
      const h = hoverSlot(s, [SLOT.showcase]);
      expect(h).not.toBe(s);
      expect(h).not.toBe(SLOT.showcase);
    }
  });
});
