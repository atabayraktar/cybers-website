/**
 * Point-cloud ceramics for the donut.c-style renderer.
 * Each model is a dense set of surface samples (position + unit normal) in model space,
 * y up, fitting inside a radius-1 sphere. Built once, rotated and z-buffered per frame.
 */
/** `ao`: per-sample ambient factor (1 open, <1 inside cavities) so openings read as holes. */
export type Mesh = { p: Float32Array; n: Float32Array; ao: Float32Array; count: number };

type V3 = [number, number, number];
type Acc = { p: number[]; n: number[]; ao: number[] };

const STEP = 0.028; // surface sample spacing in model units (~0.6 of a cell at default size)

const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const push = (acc: Acc, p: V3, n: V3, ao = 1) => {
  acc.ao.push(ao);
  acc.p.push(p[0], p[1], p[2]);
  acc.n.push(n[0], n[1], n[2]);
};

/** Resample a polyline profile [r, y][] at even arc length. Returns points with their tangent. */
function resample(profile: [number, number][], step: number) {
  const out: { r: number; y: number; dr: number; dy: number }[] = [];
  for (let i = 0; i < profile.length - 1; i++) {
    const [r0, y0] = profile[i];
    const [r1, y1] = profile[i + 1];
    const len = Math.hypot(r1 - r0, y1 - y0);
    const n = Math.max(1, Math.ceil(len / step));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      out.push({ r: r0 + (r1 - r0) * t, y: y0 + (y1 - y0) * t, dr: (r1 - r0) / len, dy: (y1 - y0) / len });
    }
  }
  return out;
}

/** Smooth a coarse profile with Chaikin corner cutting so curves read round, not faceted. */
function smooth(profile: [number, number][], passes = 2): [number, number][] {
  let pts = profile;
  for (let p = 0; p < passes; p++) {
    const next: [number, number][] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      next.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
  }
  return pts;
}

/**
 * Surface of revolution. The profile runs bottom centre -> outside -> rim -> inside -> inner bottom centre,
 * so normals point outward on the outer wall and toward the axis (at the viewer) on the inner wall.
 * `warp(theta, y, r)` optionally returns a radius multiplier (crinkles), `top(theta)` lowers rim heights.
 */
function lathe(
  acc: Acc,
  profile: [number, number][],
  warp?: (theta: number, y: number) => number,
) {
  const ring = resample(profile, STEP);
  // inner wall = samples after the rim top; darker toward the bottom so the opening reads as a hole
  let top = 0;
  ring.forEach((s, i) => {
    if (s.y >= ring[top].y - 1e-6) top = i;
  });
  let lo = Infinity;
  for (let i = top + 1; i < ring.length; i++) lo = Math.min(lo, ring[i].y);
  const aoAt = (i: number, y: number) =>
    i <= top ? 1 : 0.3 + 0.5 * Math.max(0, Math.min(1, (y - lo) / (ring[top].y - lo || 1)));
  const P = (theta: number, r: number, y: number): V3 => {
    const k = warp ? warp(theta, y) : 1;
    return [r * k * Math.cos(theta), y, r * k * Math.sin(theta)];
  };
  for (let ri = 0; ri < ring.length; ri++) {
    const s = ring[ri];
    const steps = Math.max(6, Math.ceil((2 * Math.PI * Math.max(s.r, 0.02)) / STEP));
    for (let i = 0; i < steps; i++) {
      const th = (i / steps) * Math.PI * 2;
      const p = P(th, s.r, s.y);
      let n: V3;
      if (warp && s.r > 0.02) {
        const e = 0.004;
        const dT = [P(th + e, s.r, s.y), P(th - e, s.r, s.y)];
        const dS = [P(th, s.r + s.dr * e, s.y + s.dy * e), P(th, s.r - s.dr * e, s.y - s.dy * e)];
        const a: V3 = [dS[0][0] - dS[1][0], dS[0][1] - dS[1][1], dS[0][2] - dS[1][2]];
        const b: V3 = [dT[0][0] - dT[1][0], dT[0][1] - dT[1][1], dT[0][2] - dT[1][2]];
        n = norm(cross(a, b));
      } else {
        // profile normal (dy, -dr) revolved
        n = norm([s.dy * Math.cos(th), -s.dr, s.dy * Math.sin(th)]);
      }
      push(acc, p, n, aoAt(ri, s.y));
    }
  }
}

/** Tube along a centre curve c(u), radius rad(u). Used for handles, slug body, spikes and eye stalks. */
function tube(acc: Acc, c: (u: number) => V3, rad: (u: number) => number, caps = false) {
  // estimate length for sampling
  let len = 0;
  for (let i = 0; i < 40; i++) {
    const a = c(i / 40),
      b = c((i + 1) / 40);
    len += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  }
  const nu = Math.max(4, Math.ceil(len / STEP));
  for (let i = 0; i <= nu; i++) {
    const u = i / nu;
    const p0 = c(Math.max(0, u - 0.002)),
      p1 = c(Math.min(1, u + 0.002));
    const T = norm([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]);
    const ref: V3 = Math.abs(T[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const N = norm(cross(T, ref));
    const B = cross(T, N);
    const r = rad(u);
    if (r <= 0.001) continue;
    const center = c(u);
    const nv = Math.max(6, Math.ceil((2 * Math.PI * r) / STEP));
    for (let j = 0; j < nv; j++) {
      const v = (j / nv) * Math.PI * 2;
      const d: V3 = [
        Math.cos(v) * N[0] + Math.sin(v) * B[0],
        Math.cos(v) * N[1] + Math.sin(v) * B[1],
        Math.cos(v) * N[2] + Math.sin(v) * B[2],
      ];
      push(acc, [center[0] + d[0] * r, center[1] + d[1] * r, center[2] + d[2] * r], d);
    }
  }
  if (caps) {
    // round end ball at u=1
    const e = c(1),
      r = rad(1);
    sphere(acc, e, r);
  }
}

function sphere(acc: Acc, c: V3, r: number) {
  const nl = Math.max(4, Math.ceil((Math.PI * r) / STEP));
  for (let i = 0; i <= nl; i++) {
    const phi = (i / nl) * Math.PI;
    const ring = Math.max(1, Math.ceil((2 * Math.PI * r * Math.sin(phi)) / STEP));
    for (let j = 0; j < ring; j++) {
      const th = (j / ring) * Math.PI * 2;
      const d: V3 = [Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th)];
      push(acc, [c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r], d);
    }
  }
}

/** Centre the point cloud and scale it to fit inside the unit sphere. */
function finish(acc: Acc, fit = 0.98): Mesh {
  const p = acc.p;
  const lo: V3 = [Infinity, Infinity, Infinity];
  const hi: V3 = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 3)
    for (let k = 0; k < 3; k++) {
      lo[k] = Math.min(lo[k], p[i + k]);
      hi[k] = Math.max(hi[k], p[i + k]);
    }
  const mx = (lo[0] + hi[0]) / 2;
  const my = (lo[1] + hi[1]) / 2;
  const mz = (lo[2] + hi[2]) / 2;
  let rmax = 0;
  for (let i = 0; i < p.length; i += 3)
    rmax = Math.max(rmax, Math.hypot(p[i] - mx, p[i + 1] - my, p[i + 2] - mz));
  const s = fit / rmax;
  const out = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 3) {
    out[i] = (p[i] - mx) * s;
    out[i + 1] = (p[i + 1] - my) * s;
    out[i + 2] = (p[i + 2] - mz) * s;
  }
  return { p: out, n: Float32Array.from(acc.n), ao: Float32Array.from(acc.ao), count: p.length / 3 };
}

const fresh = (): Acc => ({ p: [], n: [], ao: [] });

/** Signature crumpled cup: tapered, wide mouth, irregular vertical crinkles and a couple of dents. */
export function wrinkledCup(): Mesh {
  const a = fresh();
  const H = 0.95;
  lathe(
    a,
    [
      [0, -H],
      [0.5, -H],
      [0.53, -H + 0.04],
      [0.78, H],
      [0.74, H],
      [0.5, -H + 0.1],
      [0, -H + 0.1],
    ],
    (th, y) => {
      const t = (y + H) / (2 * H); // 0 bottom .. 1 rim
      const crinkle =
        0.075 * Math.sin(9 * th + 1.6 * Math.sin(3 * th + 0.7)) + 0.035 * Math.sin(17 * th + 4 * t);
      const dent = -0.09 * Math.exp(-(((th - 1.1) / 0.45) ** 2) - ((t - 0.55) / 0.22) ** 2);
      return 1 + (crinkle + dent) * (0.35 + 0.65 * t);
    },
  );
  return finish(a);
}

/** Mug: straight cylinder with a thick ring handle on +x. */
export function mug(): Mesh {
  const a = fresh();
  const H = 0.62,
    R = 0.58;
  lathe(
    a,
    smooth(
      [
        [0, -H],
        [R - 0.05, -H],
        [R, -H + 0.06],
        [R, H],
        [R - 0.07, H],
        [R - 0.07, -H + 0.1],
        [0, -H + 0.1],
      ],
      1,
    ),
  );
  // handle: C-shaped ring in the xy plane outside the wall
  const cx = R + 0.08,
    major = 0.36;
  tube(
    a,
    (u) => {
      const ang = -Math.PI * 0.62 + u * Math.PI * 1.24;
      return [cx + Math.cos(ang) * major * 0.8, Math.sin(ang) * major, 0];
    },
    () => 0.085,
  );
  return finish(a);
}

/** Bowl: wide, low, round belly on a small foot ring. */
export function bowl(): Mesh {
  const a = fresh();
  lathe(
    a,
    smooth(
      [
        [0, -0.55],
        [0.3, -0.55],
        [0.33, -0.49],
        [0.6, -0.42],
        [0.88, -0.14],
        [1.0, 0.3],
        [1.0, 0.52],
        [0.86, 0.54],
        [0.84, 0.46],
        [0.76, 0.1],
        [0.5, -0.2],
        [0, -0.28],
      ],
      2,
    ),
  );
  return finish(a);
}

/** Plate: thin disc with a lifted rim and a shallow well. */
export function plate(): Mesh {
  const a = fresh();
  lathe(
    a,
    smooth(
      [
        [0, -0.2],
        [0.4, -0.2],
        [0.44, -0.15],
        [0.8, -0.07],
        [1.0, 0.14],
        [1.0, 0.24],
        [0.9, 0.25],
        [0.88, 0.2],
        [0.7, -0.02],
        [0.45, -0.1],
        [0, -0.12],
      ],
      2,
    ),
  );
  return finish(a);
}

/** Vase: round belly, narrow neck, flared lip. */
export function vase(): Mesh {
  const a = fresh();
  lathe(
    a,
    smooth(
      [
        [0, -1],
        [0.3, -1],
        [0.55, -0.75],
        [0.64, -0.4],
        [0.55, -0.05],
        [0.26, 0.4],
        [0.22, 0.7],
        [0.36, 1],
        [0.31, 1],
        [0.17, 0.72],
        [0.15, 0.5],
      ],
      2,
    ),
  );
  return finish(a);
}

/** Ashtray: low thick disc, shallow well, three cigarette notches cut into the rim. */
export function ashtray(): Mesh {
  const a = fresh();
  const notch = (th: number) => {
    let k = 0;
    for (let i = 0; i < 3; i++) {
      let d = Math.abs(((th - (i * Math.PI * 2) / 3 + Math.PI) % (Math.PI * 2)) - Math.PI);
      d = Math.min(d, Math.PI * 2 - d);
      k = Math.max(k, Math.exp(-((d / 0.13) ** 2)));
    }
    return k;
  };
  // walls as lathe; notches carved by pulling the rim band inward toward the well
  lathe(
    a,
    smooth(
      [
        [0, -0.25],
        [0.86, -0.25],
        [0.95, -0.15],
        [0.95, 0.2],
        [0.88, 0.25],
        [0.66, 0.25],
        [0.6, 0.18],
        [0.6, -0.08],
        [0, -0.08],
      ],
      1,
    ),
    (th, y) => (y > 0.12 ? 1 - 0.28 * notch(th) * Math.min(1, (y - 0.12) / 0.1) : 1),
  );
  return finish(a);
}

/** Second handled cup: taller, slightly flared, with a round loop handle (reads different from mug). */
export function tallMug(): Mesh {
  const a = fresh();
  const H = 0.66;
  lathe(
    a,
    smooth(
      [
        [0, -H],
        [0.38, -H],
        [0.42, -H + 0.06],
        [0.5, 0],
        [0.64, H],
        [0.56, H],
        [0.44, 0],
        [0.36, -H + 0.12],
        [0, -H + 0.12],
      ],
      1,
    ),
  );
  // big round loop handle on the flared wall
  const cx = 0.68,
    cy = 0.02,
    rr = 0.3;
  tube(
    a,
    (u) => {
      const ang = -Math.PI * 0.72 + u * Math.PI * 1.44;
      return [cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, 0];
    },
    () => 0.1,
  );
  return finish(a);
}

/**
 * Slug, built to read at small size in side view: low long body, big round head lifted at the front,
 * two thick eye stalks with large balls, five big spikes along the back.
 */
export function slug(): Mesh {
  const a = fresh();
  const spine = (u: number): V3 => {
    const x = -0.8 + u * 1.45;
    const y = -0.3 + 0.32 * Math.max(0, (x - 0.15) / 0.5) ** 1.4; // head rises at the front
    return [x, Math.min(y, -0.02), 0];
  };
  const thick = (u: number) => {
    const tail = Math.min(1, u / 0.35); // tapered tail
    const nose = u > 0.88 ? Math.sqrt(Math.max(0, 1 - ((u - 0.88) / 0.12) ** 2)) : 1;
    return (0.08 + 0.3 * Math.sqrt(tail)) * nose + 0.004;
  };
  tube(a, spine, thick);
  // flat foot under the body
  tube(a, (u) => [-0.8 + u * 1.4, -0.55, 0], (u) => 0.12 * Math.min(1, u / 0.2) * Math.min(1, (1 - u) / 0.1));
  // eye stalks: thick, long, splayed, with big balls
  const head = spine(0.9);
  // splayed front/back as well as sideways so both stalks show in profile
  for (const [z, dx] of [[-0.1, -0.12], [0.1, 0.3]] as const) {
    const tip: V3 = [head[0] + dx, head[1] + 0.58, z * 2.4];
    tube(
      a,
      (u) => [head[0] + u * (tip[0] - head[0]), head[1] + 0.15 + u * (tip[1] - head[1] - 0.15), z + u * (tip[2] - z)],
      () => 0.06,
    );
    sphere(a, tip, 0.11);
  }
  // spikes along the back
  for (let i = 0; i < 5; i++) {
    const u = 0.2 + i * 0.13;
    const base = spine(u);
    const r0 = thick(u);
    tube(
      a,
      (t) => [base[0] - t * 0.2, base[1] + r0 * 0.6 + t * 0.48, 0],
      (t) => 0.18 * (1 - t),
    );
  }
  return finish(a, 0.96);
}

/** Jug (sürahi): round belly, narrow neck, a pinched spout on -x and a tall loop handle on +x. */
export function jug(): Mesh {
  const a = fresh();
  // spout: the top band is pulled outward and the sides pinched in, around theta = PI
  const spout = (th: number, y: number) => {
    let d = Math.abs(th - Math.PI);
    d = Math.min(d, Math.PI * 2 - d);
    const t = Math.max(0, (y - 0.45) / 0.45);
    return 1 + t * t * (0.55 * Math.exp(-((d / 0.4) ** 2)) - 0.12 * Math.exp(-(((d - 0.75) / 0.3) ** 2)));
  };
  lathe(
    a,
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
        [0.38, 0.9],
        [0.3, 0.62],
        [0.3, 0.4],
      ],
      2,
    ),
    spout,
  );
  // handle from the neck down to the belly, standing off the wall
  tube(
    a,
    (u) => {
      const ang = Math.PI * 0.55 - u * Math.PI * 1.05;
      return [0.42 + Math.cos(ang) * 0.32, 0.12 + Math.sin(ang) * 0.5, 0];
    },
    () => 0.075,
  );
  return finish(a);
}

let cache: Mesh[] | null = null;
/** Hero set, in MESH index order. */
export function meshes(): Mesh[] {
  if (!cache)
    cache = [mug(), bowl(), plate(), tallMug(), vase(), slug(), wrinkledCup(), ashtray(), jug()];
  return cache;
}
export const MESH = {
  mug: 0,
  bowl: 1,
  plate: 2,
  tallMug: 3,
  vase: 4,
  slug: 5,
  wrinkledCup: 6,
  ashtray: 7,
  jug: 8,
} as const;
