/** Scalar signed-distance helpers (no allocation, called millions of times per second). */
export type SDF = (x: number, y: number, z: number) => number;
/** Model-space point + normal -> 0..1, how much the point sits inside an open cavity (cup/bowl interior). */
export type Cavity = (
  x: number,
  y: number,
  z: number,
  nx: number,
  ny: number,
  nz: number,
) => number;
/** `swing`: when set the model rocks +-swing rad around yaw 0 instead of spinning (keeps handles in profile). */
export type Model = { sdf: SDF; bound: number; tilt: number; cavity?: Cavity; swing?: number };

/** Interior of an upright vessel: faces the axis, or is an upward floor below the rim. */
export const vesselCavity =
  (rimY: number): Cavity =>
  (x, y, z, nx, ny, nz) => {
    const r = Math.hypot(x, z) || 1;
    const inward = Math.min(1, Math.max(0, (-(x * nx + z * nz) / r) * 2));
    const floor = ny > 0.4 && y < rimY - 0.12 ? 1 : 0;
    return y < rimY + 0.04 ? Math.max(inward, floor) : 0;
  };

export const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

export const sdSphere = (x: number, y: number, z: number, r: number) => Math.hypot(x, y, z) - r;

export function sdEllipsoid(x: number, y: number, z: number, rx: number, ry: number, rz: number) {
  const k0 = Math.hypot(x / rx, y / ry, z / rz);
  const k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return (k0 * (k0 - 1)) / (k1 || 1e-6);
}

/** Torus in the XY plane (axis z). */
export const sdTorus = (x: number, y: number, z: number, big: number, small: number) =>
  Math.hypot(Math.hypot(x, y) - big, z) - small;

/** Capped cone between a and b (iq). */
export function sdCone(
  px: number,
  py: number,
  pz: number,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  ra: number,
  rb: number,
) {
  const bax = bx - ax,
    bay = by - ay,
    baz = bz - az;
  const pax = px - ax,
    pay = py - ay,
    paz = pz - az;
  const baba = bax * bax + bay * bay + baz * baz;
  const papa = pax * pax + pay * pay + paz * paz;
  const paba = (pax * bax + pay * bay + paz * baz) / baba;
  const x = Math.sqrt(Math.max(papa - paba * paba * baba, 0));
  const rba = rb - ra;
  const cax = Math.max(0, x - (paba < 0.5 ? ra : rb));
  const cay = Math.abs(paba - 0.5) - 0.5;
  const k = rba * rba + baba;
  const f = Math.min(Math.max((rba * (x - ra) + paba * baba) / k, 0), 1);
  const cbx = x - ra - f * rba;
  const cby = paba - f;
  const s = cbx < 0 && cay < 0 ? -1 : 1;
  return s * Math.sqrt(Math.min(cax * cax + cay * cay * baba, cbx * cbx + cby * cby * baba));
}

export type Profile = readonly (readonly [number, number])[];

/** One Chaikin pass: rounds the corners of a lathe profile. */
export function smoothProfile(p: Profile): [number, number][] {
  const out: [number, number][] = [[p[0][0], p[0][1]]];
  for (let i = 0; i < p.length - 1; i++) {
    const [x0, y0] = p[i];
    const [x1, y1] = p[i + 1];
    out.push(
      [0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1],
      [0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1],
    );
  }
  const last = p[p.length - 1];
  out.push([last[0], last[1]]);
  return out;
}

/** Distance from (r,y) to a thick polyline: a revolved shell of the given wall thickness. */
export function lathe(profile: Profile, thickness: number) {
  const pts = smoothProfile(profile);
  const n = pts.length - 1;
  return (r: number, y: number) => {
    let best = Infinity;
    for (let i = 0; i < n; i++) {
      const [x0, y0] = pts[i];
      const dx = pts[i + 1][0] - x0;
      const dy = pts[i + 1][1] - y0;
      const t = Math.min(
        Math.max(((r - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0),
        1,
      );
      const d = Math.hypot(r - x0 - t * dx, y - y0 - t * dy);
      if (d < best) best = d;
    }
    return best - thickness;
  };
}
