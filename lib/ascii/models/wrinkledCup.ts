import { lathe, vesselCavity, type Model } from "../sdf";

/** Signature crumpled paper-cup: tapered, vertical crinkles, ribbed waist, soft dent. Reference: wrinkled.jpg */
const wall = lathe(
  [
    [0, -0.95],
    [0.5, -0.95],
    [0.55, -0.85],
    [0.62, -0.3],
    [0.78, 0.35],
    [0.9, 0.8],
    [0.93, 0.95],
  ],
  0.06,
);

export const wrinkledCup: Model = {
  bound: 1.25,
  tilt: 0.2,
  cavity: vesselCavity(0.95),
  sdf: (x, y, z) => {
    const r = Math.hypot(x, z);
    const a = Math.atan2(z, x);
    const body = Math.min(1, Math.max(0, (0.95 - y) / 1.1)); // crinkles fade out toward the lip
    const crinkle = 0.085 * Math.sin(a * 11) + 0.025 * Math.sin(a * 23 + y);
    const ribs = 0.008 * Math.sin(y * 24) * Math.min(1, Math.max(0, (0.5 - Math.abs(y + 0.1)) * 3));
    const dent = 0.1 * Math.exp(3 * (Math.cos(a - 0.9) - 1) - ((y + 0.15) * (y + 0.15)) / 0.12);
    return wall(r - (crinkle * body + ribs + dent), y) * 0.55;
  },
};
