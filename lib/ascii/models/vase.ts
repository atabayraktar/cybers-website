import { lathe, type Model } from "../sdf";

const wall = lathe(
  [
    [0, -1],
    [0.42, -1],
    [0.7, -0.55],
    [0.76, -0.05],
    [0.55, 0.45],
    [0.26, 0.72],
    [0.24, 0.98],
    [0.36, 1.08],
  ],
  0.07,
);

/** Round-bellied vase with a narrow neck and flared lip. */
export const vase: Model = { bound: 1.25, tilt: 0.22, sdf: (x, y, z) => wall(Math.hypot(x, z), y) };
