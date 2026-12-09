import { lathe, vesselCavity, type Model } from "../sdf";

const wall = lathe(
  [
    [0, -0.45],
    [0.45, -0.45],
    [0.85, -0.1],
    [1.05, 0.4],
  ],
  0.07,
);

/** Shallow rounded bowl (kase). */
export const bowl: Model = {
  bound: 1.2,
  tilt: 0.3,
  cavity: vesselCavity(0.4),
  sdf: (x, y, z) => wall(Math.hypot(x, z), y),
};
