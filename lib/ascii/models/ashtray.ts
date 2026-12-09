import { lathe, vesselCavity, type Model } from "../sdf";

const wall = lathe(
  [
    [0, -0.25],
    [0.7, -0.25],
    [0.95, 0.0],
    [1.02, 0.3],
  ],
  0.13,
);
const NOTCHES = [0, 2.094, 4.189].map((a) => [Math.cos(a) * 0.98, 0.3, Math.sin(a) * 0.98]);

/** Low dish with three rim notches for cigarettes. */
export const ashtray: Model = {
  bound: 1.25,
  tilt: 0.35,
  cavity: vesselCavity(0.3),
  sdf: (x, y, z) => {
    let d = wall(Math.hypot(x, z), y);
    for (const [nx, ny, nz] of NOTCHES) d = Math.max(d, 0.24 - Math.hypot(x - nx, y - ny, z - nz));
    return d;
  },
};
