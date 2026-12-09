import { lathe, sdTorus, vesselCavity, type Model } from "../sdf";

const wall = lathe(
  [
    [0, -0.5],
    [0.8, -0.5],
    [0.88, -0.25],
    [0.9, 0.5],
    [0.85, 0.52],
  ],
  0.08,
);

/** Low wide mug with a looped handle (torus half). Reference: kupa-*.jpg */
export const mug: Model = {
  bound: 1.55,
  tilt: 0.22,
  swing: 0.55,
  cavity: vesselCavity(0.52),
  sdf: (px, y, z) => {
    const x = px + 0.2;
    const body = wall(Math.hypot(x, z), y);
    const hx = x - 1.0;
    const hy = y - 0.1;
    const handle = Math.max(sdTorus(hx, hy, z, 0.42, 0.12), -hx - 0.05);
    return Math.min(body, handle);
  },
};
