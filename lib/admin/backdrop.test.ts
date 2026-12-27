import { expect, it } from "vitest";
import { backdrop } from "./backdrop";

it("finds the studio colour even when the product touches a side", () => {
  const [w, h] = [40, 40];
  const px = new Uint8ClampedArray(w * h * 4);
  for (let p = 0; p < w * h; p++) {
    const product = p % w > 15 && p % w < 30;
    px.set(product ? [250, 250, 250, 255] : [20, 55, 75, 255], p * 4);
  }
  expect(backdrop(px, w, h)).toBe("#14374b");
});
