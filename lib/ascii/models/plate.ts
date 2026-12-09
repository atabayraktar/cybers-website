import { lathe, type Model } from "../sdf";

/** Thin disc: flat well, a raised rim ring and a lip, tilted ~20 deg. */
const wall = lathe(
  [
    [0, 0],
    [0.62, 0],
    [0.8, 0.04],
    [0.92, 0.16],
    [1.08, 0.16],
    [1.18, 0.1],
  ],
  0.035,
);

export const plate: Model = {
  bound: 1.3,
  tilt: 0.36,
  cavity: (x, y, z) => (y < 0.1 && Math.hypot(x, z) < 0.85 ? 0.5 : 0),
  sdf: (x, y, z) => wall(Math.hypot(x, z), y),
};
