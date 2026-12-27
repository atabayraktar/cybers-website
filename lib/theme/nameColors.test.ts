import { expect, it } from "vitest";
import { NAME_COLORS } from "./nameColors";
import { PAGE_BG } from "./palette";

const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
it("keeps product names readable on the page", () => {
  for (const c of NAME_COLORS)
    expect((light(PAGE_BG) + 0.05) / (light(c) + 0.05)).toBeGreaterThanOrEqual(4.5);
});
