import { sdCone, sdEllipsoid, sdSphere, smin, type Model } from "../sdf";

/** [ax,ay,az, bx,by,bz, baseRadius, tipRadius]: a row of back spikes plus two side spikes. Reference: slug-*.jpg */
const SPIKES = [
  [-0.85, 0.15, 0, -1.05, 0.6, 0.05, 0.26, 0.05],
  [-0.5, 0.3, 0.2, -0.65, 0.85, 0.3, 0.28, 0.05],
  [-0.4, 0.3, -0.2, -0.5, 0.85, -0.3, 0.28, 0.05],
  [-0.05, 0.38, 0.22, 0, 0.92, 0.3, 0.28, 0.05],
  [0, 0.38, -0.22, 0.05, 0.92, -0.3, 0.28, 0.05],
  [0.4, 0.34, 0.2, 0.5, 0.8, 0.28, 0.26, 0.05],
  [0.4, 0.34, -0.2, 0.5, 0.8, -0.28, 0.26, 0.05],
  [0.2, 0.0, 0.5, 0.3, 0.1, 0.95, 0.22, 0.05],
  [0.2, 0.0, -0.5, 0.3, 0.1, -0.95, 0.22, 0.05],
] as const;

/** Body + raised head with two eye stalks, spiked back. */
export const slug: Model = {
  bound: 1.5,
  tilt: 0.25,
  swing: 0.5,
  sdf: (x, y, z) => {
    let d = sdEllipsoid(x + 0.1, y + 0.05, z, 1.1, 0.5, 0.62);
    d = smin(d, sdSphere(x - 1.0, y - 0.05, z, 0.34), 0.2);
    for (const s of SPIKES)
      d = smin(d, sdCone(x, y, z, s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7]), 0.1);
    for (const side of [-1, 1]) {
      d = smin(
        d,
        sdCone(x, y, z, 1.05, 0.25, side * 0.13, 1.2, 0.78, side * 0.2, 0.09, 0.06),
        0.06,
      );
      d = Math.min(d, sdSphere(x - 1.2, y - 0.82, z - side * 0.2, 0.1));
    }
    return Math.max(d, -(y + 0.4));
  },
};
