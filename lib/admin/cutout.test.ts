import { describe, expect, it } from "vitest";
import { applyMask, backgroundMask, estimateBackground } from "./cutout";

/** 20x20 pink backdrop, a 8x8 dark square in the middle with a 4x4 pink hole. */
function scene() {
  const w = 20,
    h = 20;
  const d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const inSq = x >= 6 && x < 14 && y >= 6 && y < 14;
      const hole = x >= 8 && x < 12 && y >= 8 && y < 12;
      const c = inSq && !hole ? [120, 30, 90] : [255, 180, 230];
      d.set([...c, 255], (y * w + x) * 4);
    }
  return { w, h, d };
}

describe("cutout", () => {
  it("detects a uniform backdrop", () => {
    const { w, h, d } = scene();
    const bg = estimateBackground(d, w, h);
    expect(bg.uniform).toBe(true);
    expect(bg.color[0]).toBeGreaterThan(240);
  });
  it("clears the outside but keeps the object", () => {
    const { w, h, d } = scene();
    const m = backgroundMask(d, w, h, [255, 180, 230]);
    expect(m[0]).toBe(1);
    expect(m[10 * w + 7]).toBe(0);
  });
  it("applyMask makes background transparent and the object opaque", () => {
    const { w, h, d } = scene();
    const bg: [number, number, number] = [255, 180, 230];
    applyMask(d, w, h, backgroundMask(d, w, h, bg, 46), bg);
    expect(d[3]).toBe(0);
    expect(d[(7 * w + 7) * 4 + 3]).toBe(255);
  });
});
