import type { Model } from "./sdf";

/** Static fallback order (light to dense) for tests and the model sheet; the engine measures its own. */
export const RAMP = " .-crCSARM";

/** Ramp index for an ink amount in 0..1 (0 = blank). */
export const inkToIndex = (ink: number) =>
  Math.min(RAMP.length - 1, Math.max(0, Math.round(ink * (RAMP.length - 1))));

/** Light from the upper left, in front. Normalised. */
const LIGHT = [-0.6, 0.5, 0.62] as const;
const L_LEN = Math.hypot(...LIGHT);
const L = LIGHT.map((v) => v / L_LEN);

const H = [L[0], L[1], L[2] + 1];
const H_LEN = Math.hypot(...H);

/**
 * Surface ink for a unit view-space normal: the lit side is always the densest, shadow sparse, so
 * a body reads as a solid in both ink modes. `lit` (0..1) is occlusion/shadow, `cav` darkens
 * cavities. A grazing rim keeps the silhouette crisp. The specular glint is a dense peak for light
 * ink and a clean blank "paper glint" for dark ink (dense dark glyphs would read as shadow there).
 */
export function surfaceInk(
  nx: number,
  ny: number,
  nz: number,
  invert: boolean,
  lit = 1,
  cav = 0,
): number {
  const diffuse = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
  const lum = (0.2 + 0.72 * Math.pow(Math.min(1, diffuse * 1.05), 1.15) * lit) * (1 - 0.85 * cav);
  const rim = Math.pow(1 - Math.min(1, Math.abs(nz)), 2);
  const spec = Math.pow(Math.max(0, (nx * H[0] + ny * H[1] + nz * H[2]) / H_LEN), 60) * lit;
  const ink = Math.max(lum, rim * 0.55);
  return invert ? Math.max(0.06, ink - spec * 1.2) : Math.min(1, ink + spec);
}

/** Rotation (view = Rx(tilt) * Ry(yaw) * Rz(roll) * model) as a row-major 3x3. */
export function rotation(yaw: number, tilt: number, roll = 0): number[] {
  const [cy, sy, cx, sx, cz, sz] = [
    Math.cos(yaw),
    Math.sin(yaw),
    Math.cos(tilt),
    Math.sin(tilt),
    Math.cos(roll),
    Math.sin(roll),
  ];
  const ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy];
  const rx = [1, 0, 0, 0, cx, -sx, 0, sx, cx];
  const rz = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
  const mul = (a: number[], b: number[]) =>
    [0, 1, 2].flatMap((i) =>
      [0, 1, 2].map((j) => a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]),
    );
  return mul(rx, mul(ry, rz));
}

const MAX_STEPS = 56;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Orthographic sphere-tracing of `model` into a cols x rows grid of ramp indices (-1 = empty).
 * The grid spans [-bound, bound] on both axes, so non-square cells stretch evenly.
 * Shading: directional diffuse + ambient, soft shadow toward the light, 2-tap occlusion, rim.
 */
export function renderModel(
  model: Model,
  rot: number[],
  cols: number,
  rows: number,
  out: Int8Array,
  invert: boolean,
) {
  const { sdf, bound } = model;
  // model = R^T * view
  const bx = rot[6],
    by = rot[7],
    bz = rot[8]; // R^T * (0,0,1)
  const lx = rot[0] * L[0] + rot[3] * L[1] + rot[6] * L[2];
  const ly = rot[1] * L[0] + rot[4] * L[1] + rot[7] * L[2];
  const lz = rot[2] * L[0] + rot[5] * L[1] + rot[8] * L[2];
  const e = 0.01;
  for (let j = 0; j < rows; j++) {
    const v = (1 - ((j + 0.5) / rows) * 2) * bound;
    for (let i = 0; i < cols; i++) {
      const u = (((i + 0.5) / cols) * 2 - 1) * bound;
      const k = j * cols + i;
      out[k] = -1;
      if (u * u + v * v > bound * bound) continue;
      const ax = rot[0] * u + rot[3] * v;
      const ay = rot[1] * u + rot[4] * v;
      const az = rot[2] * u + rot[5] * v;
      let t = bound;
      let hit = false;
      for (let s = 0; s < MAX_STEPS && t > -bound; s++) {
        const d = sdf(ax + bx * t, ay + by * t, az + bz * t);
        if (d < 0.004) {
          hit = true;
          break;
        }
        t -= d * 0.75;
      }
      if (!hit) continue;
      const px = ax + bx * t,
        py = ay + by * t,
        pz = az + bz * t;
      const d1 = sdf(px + e, py - e, pz - e),
        d2 = sdf(px - e, py - e, pz + e);
      const d3 = sdf(px - e, py + e, pz - e),
        d4 = sdf(px + e, py + e, pz + e);
      const mx = d1 - d2 - d3 + d4,
        my = -d1 - d2 + d3 + d4,
        mz = -d1 + d2 - d3 + d4;
      const len = Math.hypot(mx, my, mz) || 1;
      const [mnx, mny, mnz] = [mx / len, my / len, mz / len];
      // occlusion: how much solid sits close along the normal
      const o1 = sdf(px + mnx * 0.1, py + mny * 0.1, pz + mnz * 0.1);
      const o2 = sdf(px + mnx * 0.3, py + mny * 0.3, pz + mnz * 0.3);
      const ao = 1 - 0.8 * (0.5 * clamp01((0.1 - o1) / 0.1) + 0.5 * clamp01((0.3 - o2) / 0.3));
      // soft shadow toward the light
      let sh = 1;
      const ox = px + mnx * 0.04,
        oy = py + mny * 0.04,
        oz = pz + mnz * 0.04;
      for (let s = 0, ts = 0.08; s < 14 && sh > 0.02; s++) {
        const h = sdf(ox + lx * ts, oy + ly * ts, oz + lz * ts);
        sh = Math.min(sh, (7 * h) / ts);
        ts += Math.min(0.35, Math.max(0.035, h));
      }
      const nx = rot[0] * mnx + rot[1] * mny + rot[2] * mnz;
      const ny = rot[3] * mnx + rot[4] * mny + rot[5] * mnz;
      const nz = rot[6] * mnx + rot[7] * mny + rot[8] * mnz;
      const cav = model.cavity ? model.cavity(px, py, pz, mnx, mny, mnz) : 0;
      out[k] = inkToIndex(surfaceInk(nx, ny, nz, invert, ao * (0.55 + 0.45 * clamp01(sh)), cav));
    }
  }
  // crisp one-cell outline on the silhouette
  const edge = RAMP.length - 3;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      if (out[k] < 0) continue;
      if (
        i === 0 ||
        j === 0 ||
        i === cols - 1 ||
        j === rows - 1 ||
        out[k - 1] < 0 ||
        out[k + 1] < 0 ||
        out[k - cols] < 0 ||
        out[k + cols] < 0
      )
        out[k] = Math.max(out[k], edge);
    }
}
