/**
 * Triangle meshes for the WebGL ASCII renderer (glRenderer.ts), built once from simple primitives.
 * Model space: y up, centred and scaled to fit the unit sphere. Each primitive keeps its own vertices
 * (smooth normals inside a primitive, a crease where primitives meet, like a joined clay part).
 * `ao` is a per-vertex ambient factor (<1 inside cups and bowls) so openings read as holes.
 */
export type TriMesh = { pos: Float32Array; nor: Float32Array; ao: Float32Array; idx: Uint32Array };

type V3 = [number, number, number];

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

class Builder {
  p: number[] = [];
  ao: number[] = [];
  i: number[] = [];
  /** First vertex of each primitive, for per-primitive normal orientation. */
  starts: number[] = [];
  get n() {
    return this.p.length / 3;
  }
  begin() {
    this.starts.push(this.n);
  }
  v(p: V3, ao = 1) {
    this.p.push(p[0], p[1], p[2]);
    this.ao.push(ao);
    return this.n - 1;
  }
  quad(a: number, b: number, c: number, d: number) {
    this.i.push(a, b, c, a, c, d);
  }
  tri(a: number, b: number, c: number) {
    this.i.push(a, b, c);
  }
}

/** Chaikin corner cutting: coarse profiles read round instead of faceted. */
export function smooth(profile: [number, number][], passes = 2): [number, number][] {
  let pts = profile;
  for (let p = 0; p < passes; p++) {
    const next: [number, number][] = [pts[0]];
    for (let k = 0; k < pts.length - 1; k++) {
      const [a, b] = [pts[k], pts[k + 1]];
      next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      next.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
  }
  return pts;
}

/** Even arc-length resample of a [r, y] polyline. */
function resample(profile: [number, number][], step: number): [number, number][] {
  const out: [number, number][] = [];
  for (let k = 0; k < profile.length - 1; k++) {
    const [r0, y0] = profile[k];
    const [r1, y1] = profile[k + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(r1 - r0, y1 - y0) / step));
    for (let s = 0; s < n; s++) out.push([r0 + ((r1 - r0) * s) / n, y0 + ((y1 - y0) * s) / n]);
  }
  out.push(profile[profile.length - 1]);
  return out;
}

const SEG = 96; // segments around a lathe

/**
 * Surface of revolution. Profile: bottom centre -> outer wall -> rim -> inner wall -> inner bottom centre,
 * so one oriented surface folds back on itself: normals face out on the outside and toward the axis
 * (at the viewer) inside. `warp(theta, y)` multiplies the radius (crinkles, spouts, notches).
 */
function lathe(
  b: Builder,
  profile: [number, number][],
  warp?: (theta: number, y: number) => number,
  step = 0.03,
) {
  b.begin();
  const ring = resample(profile, step);
  let top = 0;
  ring.forEach((s, k) => {
    if (s[1] >= ring[top][1] - 1e-6) top = k;
  });
  let lo = Infinity;
  for (let k = top + 1; k < ring.length; k++) lo = Math.min(lo, ring[k][1]);
  const hi = ring[top][1];
  // inside darkens toward the bottom so the opening reads as a hole
  const aoAt = (k: number, y: number) =>
    k <= top ? 1 : 0.62 + 0.38 * Math.max(0, Math.min(1, (y - lo) / (hi - lo || 1)));
  const rows: number[][] = [];
  ring.forEach(([r, y], k) => {
    const row: number[] = [];
    for (let s = 0; s < SEG; s++) {
      const th = (s / SEG) * Math.PI * 2;
      const rr = r * (warp ? warp(th, y) : 1);
      row.push(b.v([rr * Math.cos(th), y, rr * Math.sin(th)], aoAt(k, y)));
    }
    rows.push(row);
  });
  for (let k = 0; k < rows.length - 1; k++)
    for (let s = 0; s < SEG; s++) {
      const s1 = (s + 1) % SEG;
      b.quad(rows[k][s], rows[k + 1][s], rows[k + 1][s1], rows[k][s1]);
    }
}

/** Parametric closed blob: unit-sphere direction -> point. Good for slug bodies and balls. */
function blob(b: Builder, f: (d: V3, lat: number, lon: number) => V3, nLat = 48, nLon = 96) {
  b.begin();
  const rows: number[][] = [];
  for (let a = 0; a <= nLat; a++) {
    const lat = (a / nLat) * Math.PI; // 0 top .. PI bottom
    const row: number[] = [];
    for (let o = 0; o < nLon; o++) {
      const lon = (o / nLon) * Math.PI * 2;
      const d: V3 = [Math.sin(lat) * Math.cos(lon), Math.cos(lat), Math.sin(lat) * Math.sin(lon)];
      row.push(b.v(f(d, lat, lon)));
    }
    rows.push(row);
  }
  for (let a = 0; a < nLat; a++)
    for (let o = 0; o < nLon; o++) {
      const o1 = (o + 1) % nLon;
      b.quad(rows[a][o], rows[a][o1], rows[a + 1][o1], rows[a + 1][o]);
    }
}

const ball = (b: Builder, c: V3, r: number, n = 20) =>
  blob(b, (d) => [c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r], n, n * 2);

/** Tube along c(u) with radius rad(u), parallel-transported frames (no twist), round caps. */
function tube(
  b: Builder,
  c: (u: number) => V3,
  rad: (u: number) => number,
  { nu = 40, nv = 28, caps = true }: { nu?: number; nv?: number; caps?: boolean } = {},
) {
  b.begin();
  const T = (u: number) => norm(sub(c(Math.min(1, u + 0.002)), c(Math.max(0, u - 0.002))));
  let t0 = T(0);
  let N = norm(cross(t0, Math.abs(t0[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
  const rows: number[][] = [];
  for (let k = 0; k <= nu; k++) {
    const u = k / nu;
    const t = T(u);
    // parallel transport: remove the tangent component from the previous normal
    const dt = N[0] * t[0] + N[1] * t[1] + N[2] * t[2];
    N = norm([N[0] - t[0] * dt, N[1] - t[1] * dt, N[2] - t[2] * dt]);
    const B = cross(t, N);
    t0 = t;
    const p = c(u);
    const r = Math.max(rad(u), 0.002);
    const row: number[] = [];
    for (let j = 0; j < nv; j++) {
      const v = (j / nv) * Math.PI * 2;
      const cv = Math.cos(v),
        sv = Math.sin(v);
      row.push(
        b.v([
          p[0] + (N[0] * cv + B[0] * sv) * r,
          p[1] + (N[1] * cv + B[1] * sv) * r,
          p[2] + (N[2] * cv + B[2] * sv) * r,
        ]),
      );
    }
    rows.push(row);
  }
  for (let k = 0; k < nu; k++)
    for (let j = 0; j < nv; j++) {
      const j1 = (j + 1) % nv;
      b.quad(rows[k][j], rows[k + 1][j], rows[k + 1][j1], rows[k][j1]);
    }
  if (caps) {
    ball(b, c(0), Math.max(rad(0), 0.002), 12);
    ball(b, c(1), Math.max(rad(1), 0.002), 12);
  }
}

/** Area-weighted vertex normals, flipped per primitive so its farthest vertex faces outward. */
function finish(b: Builder, fit = 0.98): TriMesh {
  const P = b.p;
  const nor = new Float32Array(P.length);
  const I = b.i;
  for (let k = 0; k < I.length; k += 3) {
    const [ia, ib, ic] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3];
    const A: V3 = [P[ia], P[ia + 1], P[ia + 2]];
    const fn = cross(sub([P[ib], P[ib + 1], P[ib + 2]], A), sub([P[ic], P[ic + 1], P[ic + 2]], A));
    for (const v of [ia, ib, ic]) {
      nor[v] += fn[0];
      nor[v + 1] += fn[1];
      nor[v + 2] += fn[2];
    }
  }
  for (let v = 0; v < nor.length; v += 3) {
    const [x, y, z] = norm([nor[v], nor[v + 1], nor[v + 2]]);
    nor[v] = x;
    nor[v + 1] = y;
    nor[v + 2] = z;
  }
  const starts = [...b.starts, b.n];
  for (let s = 0; s < starts.length - 1; s++) {
    const [v0, v1] = [starts[s], starts[s + 1]];
    let cx = 0,
      cy = 0,
      cz = 0;
    for (let v = v0; v < v1; v++) {
      cx += P[v * 3];
      cy += P[v * 3 + 1];
      cz += P[v * 3 + 2];
    }
    const m = v1 - v0;
    [cx, cy, cz] = [cx / m, cy / m, cz / m];
    let far = v0,
      fd = -1;
    for (let v = v0; v < v1; v++) {
      const d = Math.hypot(P[v * 3] - cx, P[v * 3 + 1] - cy, P[v * 3 + 2] - cz);
      if (d > fd) [fd, far] = [d, v];
    }
    const out =
      nor[far * 3] * (P[far * 3] - cx) +
      nor[far * 3 + 1] * (P[far * 3 + 1] - cy) +
      nor[far * 3 + 2] * (P[far * 3 + 2] - cz);
    if (out < 0) for (let v = v0 * 3; v < v1 * 3; v++) nor[v] = -nor[v];
  }
  // centre on the bounding box, scale into the unit sphere
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  for (let v = 0; v < P.length; v += 3)
    for (let k = 0; k < 3; k++) {
      lo[k] = Math.min(lo[k], P[v + k]);
      hi[k] = Math.max(hi[k], P[v + k]);
    }
  const mid = [0, 1, 2].map((k) => (lo[k] + hi[k]) / 2);
  let rmax = 0;
  for (let v = 0; v < P.length; v += 3)
    rmax = Math.max(rmax, Math.hypot(P[v] - mid[0], P[v + 1] - mid[1], P[v + 2] - mid[2]));
  const s = fit / rmax;
  const pos = new Float32Array(P.length);
  for (let v = 0; v < P.length; v += 3)
    for (let k = 0; k < 3; k++) pos[v + k] = (P[v + k] - mid[k]) * s;
  return { pos, nor, ao: Float32Array.from(b.ao), idx: Uint32Array.from(I) };
}

/* ------------------------------------------------------------------ models */

/** Signature crumpled cup (bardak): tapered, wide mouth, irregular vertical crinkles and a dent. */
function wrinkledCup(): TriMesh {
  const b = new Builder();
  const H = 0.95;
  lathe(
    b,
    smooth(
      [
        [0, -H],
        [0.48, -H],
        [0.53, -H + 0.05],
        [0.78, H - 0.02],
        [0.76, H],
        [0.72, H - 0.02],
        [0.5, -H + 0.12],
        [0, -H + 0.12],
      ],
      1,
    ),
    (th, y) => {
      const t = (y + H) / (2 * H);
      const crinkle =
        0.085 * Math.sin(8 * th + 1.6 * Math.sin(3 * th + 0.7)) + 0.03 * Math.sin(15 * th + 4 * t);
      const dent = -0.1 * Math.exp(-(((th - 1.1) / 0.5) ** 2) - ((t - 0.55) / 0.22) ** 2);
      return 1 + (crinkle + dent) * (0.3 + 0.7 * t);
    },
  );
  return finish(b);
}

/** Mug (kupa): straight cylinder, thick C handle on +x. */
function mug(): TriMesh {
  const b = new Builder();
  const H = 0.62,
    R = 0.58;
  lathe(
    b,
    smooth(
      [
        [0, -H],
        [R - 0.05, -H],
        [R, -H + 0.06],
        [R, H],
        [R - 0.035, H + 0.02],
        [R - 0.07, H],
        [R - 0.07, -H + 0.1],
        [0, -H + 0.1],
      ],
      1,
    ),
  );
  const cx = R + 0.06;
  tube(
    b,
    (u) => {
      const ang = -Math.PI * 0.6 + u * Math.PI * 1.2;
      return [cx + Math.cos(ang) * 0.3, Math.sin(ang) * 0.38, 0];
    },
    () => 0.085,
  );
  return finish(b);
}

/** Tall flared mug with a big round loop handle. */
function tallMug(): TriMesh {
  const b = new Builder();
  const H = 0.66;
  lathe(
    b,
    smooth(
      [
        [0, -H],
        [0.38, -H],
        [0.42, -H + 0.06],
        [0.5, 0],
        [0.64, H],
        [0.6, H + 0.015],
        [0.57, H],
        [0.44, 0],
        [0.36, -H + 0.12],
        [0, -H + 0.12],
      ],
      1,
    ),
  );
  tube(
    b,
    (u) => {
      const ang = -Math.PI * 0.7 + u * Math.PI * 1.4;
      return [0.66 + Math.cos(ang) * 0.28, 0.02 + Math.sin(ang) * 0.3, 0];
    },
    () => 0.095,
  );
  return finish(b);
}

/** Bowl (kase): wide, low, round belly on a small foot ring. */
function bowl(): TriMesh {
  const b = new Builder();
  lathe(
    b,
    smooth(
      [
        [0, -0.55],
        [0.3, -0.55],
        [0.33, -0.49],
        [0.6, -0.42],
        [0.88, -0.14],
        [1.0, 0.3],
        [1.0, 0.5],
        [0.95, 0.54],
        [0.88, 0.5],
        [0.84, 0.3],
        [0.7, 0.0],
        [0.45, -0.22],
        [0, -0.28],
      ],
      2,
    ),
  );
  return finish(b);
}

/** Plate (tabak): thin disc, lifted rim, shallow well. */
function plate(): TriMesh {
  const b = new Builder();
  lathe(
    b,
    smooth(
      [
        [0, -0.2],
        [0.4, -0.2],
        [0.44, -0.15],
        [0.8, -0.07],
        [1.0, 0.14],
        [1.0, 0.24],
        [0.94, 0.26],
        [0.88, 0.2],
        [0.7, -0.02],
        [0.45, -0.1],
        [0, -0.12],
      ],
      2,
    ),
  );
  return finish(b);
}

/** Vase: round belly, narrow neck, flared lip. */
function vase(): TriMesh {
  const b = new Builder();
  lathe(
    b,
    smooth(
      [
        [0, -1],
        [0.3, -1],
        [0.55, -0.75],
        [0.64, -0.4],
        [0.55, -0.05],
        [0.26, 0.4],
        [0.22, 0.7],
        [0.36, 0.98],
        [0.34, 1.0],
        [0.3, 0.98],
        [0.17, 0.72],
        [0.15, 0.5],
        [0, 0.45],
      ],
      2,
    ),
  );
  return finish(b);
}

/** Ashtray (küllük): low thick disc, shallow well, three cigarette notches in the rim. */
function ashtray(): TriMesh {
  const b = new Builder();
  const notch = (th: number) => {
    let k = 0;
    for (let i = 0; i < 3; i++) {
      let d = Math.abs(th - (i * Math.PI * 2) / 3) % (Math.PI * 2);
      d = Math.min(d, Math.PI * 2 - d);
      k = Math.max(k, Math.exp(-((d / 0.14) ** 2)));
    }
    return k;
  };
  lathe(
    b,
    smooth(
      [
        [0, -0.25],
        [0.86, -0.25],
        [0.95, -0.15],
        [0.95, 0.2],
        [0.88, 0.26],
        [0.66, 0.25],
        [0.6, 0.18],
        [0.6, -0.08],
        [0, -0.08],
      ],
      1,
    ),
    (th, y) => (y > 0.1 ? 1 - 0.3 * notch(th) * Math.min(1, (y - 0.1) / 0.1) : 1),
  );
  return finish(b);
}

/** Jug (sürahi): round belly, narrow neck, pinched spout on -x, tall loop handle on +x. */
function jug(): TriMesh {
  const b = new Builder();
  const spout = (th: number, y: number) => {
    let d = Math.abs(th - Math.PI);
    d = Math.min(d, Math.PI * 2 - d);
    const t = Math.max(0, (y - 0.45) / 0.45);
    return (
      1 + t * t * (0.55 * Math.exp(-((d / 0.4) ** 2)) - 0.12 * Math.exp(-(((d - 0.75) / 0.3) ** 2)))
    );
  };
  lathe(
    b,
    smooth(
      [
        [0, -0.9],
        [0.42, -0.9],
        [0.47, -0.84],
        [0.62, -0.45],
        [0.6, -0.05],
        [0.4, 0.35],
        [0.36, 0.6],
        [0.44, 0.9],
        [0.41, 0.92],
        [0.38, 0.9],
        [0.3, 0.62],
        [0.3, 0.4],
        [0, 0.36],
      ],
      2,
    ),
    spout,
  );
  tube(
    b,
    (u) => {
      const ang = Math.PI * 0.55 - u * Math.PI * 1.05;
      return [0.42 + Math.cos(ang) * 0.32, 0.12 + Math.sin(ang) * 0.5, 0];
    },
    () => 0.075,
  );
  return finish(b);
}

/**
 * Sea-slug figure, after the studio's pieces (public/instagram/Df4NAtOI8vT, DbOgTTqjI70): a low, wide,
 * pebble-flat oval body with a wavy mantle edge, two thick horns standing up at the front, a short
 * two-prong tuft at the back and a round eye. The head end is +x.
 */
function slug(): TriMesh {
  const b = new Builder();
  const L = 1.0, // half length
    W = 0.56, // half width
    TOP = 0.44, // dome height
    BOT = 0.1; // belly, nearly flat
  blob(b, (d, _lat, lon) => {
    // plan outline: rounder head, slightly narrower tail, wavy mantle skirt
    const x = d[0];
    const taper = 1 - 0.38 * Math.max(0, -x) ** 1.4 + 0.04 * Math.max(0, x);
    const wave = 1 + 0.035 * Math.sin(7 * lon) * (1 - Math.abs(d[1]));
    const y = d[1] > 0 ? d[1] * TOP * (1 - 0.15 * Math.max(0, -x)) : d[1] * BOT;
    return [x * L * wave, y, d[2] * W * taper * wave];
  });
  // surface height at plan point (x, z), to plant parts on the dome
  const dome = (x: number, z: number) => {
    const u = Math.min(1, (x / L) ** 2 + (z / W) ** 2);
    return TOP * Math.sqrt(1 - u) * (1 - 0.15 * Math.max(0, -x / L));
  };
  // front horns (rhinophores): thick, tapered, splayed, tipped slightly forward
  for (const s of [-1, 1]) {
    const bx = 0.58,
      bz = s * 0.2;
    const by = dome(bx, bz) - 0.04;
    const tip: V3 = [bx + 0.12, by + 0.42, bz + s * 0.12];
    tube(
      b,
      (u) => {
        const bend = Math.sin(u * Math.PI) * 0.04;
        return [bx + (tip[0] - bx) * u + bend, by + (tip[1] - by) * u, bz + (tip[2] - bz) * u];
      },
      (u) => 0.16 * (1 - u) + 0.075,
      { nu: 24, nv: 24 },
    );
  }
  // back tuft: two short prongs leaning backward
  for (const s of [-1, 1]) {
    const bx = -0.55,
      bz = s * 0.09;
    const by = dome(bx, bz) - 0.04;
    const tip: V3 = [bx - 0.12, by + 0.3, bz + s * 0.12];
    tube(
      b,
      (u) => [bx + (tip[0] - bx) * u, by + (tip[1] - by) * u, bz + (tip[2] - bz) * u],
      (u) => 0.12 * (1 - u) + 0.055,
      { nu: 16, nv: 20 },
    );
  }
  // round eye on the head, slightly proud of the surface
  for (const s of [-1, 1]) ball(b, [0.8, dome(0.8, s * 0.26) * 0.8, s * 0.26], 0.11, 16);
  return finish(b, 0.97);
}

/** Hero set, in MESH order (lib/ascii/mesh.ts). */
const cache: TriMesh[] = [];
export const triBuilders: readonly (() => TriMesh)[] = [
  mug,
  bowl,
  plate,
  tallMug,
  vase,
  slug,
  wrinkledCup,
  ashtray,
  jug,
].map((build, i) => () => (cache[i] ??= build()));
export const triMeshes = (): TriMesh[] => triBuilders.map((build) => build());
