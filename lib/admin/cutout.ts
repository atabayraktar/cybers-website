export type CutOptions = { tol?: number; dark?: number; solid?: boolean };

/**
 * Cuts a product out of a flat studio backdrop. A shadow is the backdrop's own colour, only darker,
 * so a pixel counts as background when it lies on the line from black to the backdrop colour.
 * Flood fill from the border keeps same-coloured paint inside the product; big enclosed areas
 * (a ring, a handle) are cleared too. `solid`: a cup without a handle, has no holes and no bites.
 * Changes the RGBA pixels in place and returns the box that holds the product, or null.
 */
export function cutPixels(
  d: Uint8ClampedArray,
  w: number,
  h: number,
  { tol = 20, dark = 0.42, solid = false }: CutOptions = {},
): { x: number; y: number; w: number; h: number } | null {
  const n = w * h;

  // backdrop: per-channel median of the top corners and side edges
  const edge: number[] = [];
  for (let y = 0; y < h * 0.6; y += 3) for (const x of [2, 6, w - 7, w - 3]) edge.push(y * w + x);
  const med = (k: number) => edge.map((p) => d[p * 4 + k]).sort((a, b) => a - b)[edge.length >> 1];
  const bg = [med(0), med(1), med(2)];
  const bb = bg.reduce((s, v) => s + v * v, 0) || 1;

  /** 0 = surely background, 1 = surely product */
  const score = new Float32Array(n);
  for (let p = 0; p < n; p++) {
    const c = [d[p * 4], d[p * 4 + 1], d[p * 4 + 2]];
    const k = (c[0] * bg[0] + c[1] * bg[1] + c[2] * bg[2]) / bb;
    const off = Math.hypot(...c.map((v, i) => v - k * bg[i]));
    const low = k < dark ? (dark - k) * 160 : 0;
    const high = k > 1.12 ? (k - 1.12) * Math.sqrt(bb) : 0;
    score[p] = Math.min(1, Math.max(0, (off + low + high - tol * 0.6) / (tol * 0.8)));
  }

  const mask = new Uint8Array(n);
  const fill = (seeds: number[], limit: number, min: number) => {
    const seen: number[] = [];
    const q = seeds.filter((p) => !mask[p] && score[p] <= limit);
    for (const p of q) mask[p] = 2;
    while (q.length) {
      const p = q.pop()!;
      seen.push(p);
      const x = p % w;
      for (const o of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w])
        if (o >= 0 && o < n && !mask[o] && score[o] <= limit) {
          mask[o] = 2;
          q.push(o);
        }
    }
    const v = seen.length >= min ? 1 : 3;
    for (const p of seen) mask[p] = v;
  };
  const border: number[] = [];
  for (let x = 0; x < w; x++) border.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) border.push(y * w, y * w + w - 1);
  fill(border, 0.5, 0);
  if (!solid)
    for (let p = 0; p < n; p++) if (!mask[p] && score[p] < 0.15) fill([p], 0.3, n * 0.0006);

  // drop specks: keep only pieces of a sensible size
  const label = new Int32Array(n);
  const sizes = [0];
  for (let s = 0; s < n; s++) {
    if (mask[s] === 1 || label[s]) continue;
    const id = sizes.length;
    const q = [s];
    label[s] = id;
    let size = 0;
    while (q.length) {
      const p = q.pop()!;
      size++;
      const x = p % w;
      for (const o of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w])
        if (o >= 0 && o < n && mask[o] !== 1 && !label[o]) {
          label[o] = id;
          q.push(o);
        }
    }
    sizes.push(size);
  }
  const biggest = Math.max(...sizes);

  const alpha = new Uint8Array(n);
  for (let p = 0; p < n; p++) if (label[p] && sizes[label[p]] > biggest * 0.01) alpha[p] = 255;
  if (solid) {
    // everything between the first and last product pixel of a column, then of a row, is product
    const span = (count: number, len: number, at: (a: number, b: number) => number) => {
      for (let a = 0; a < count; a++) {
        let lo = -1;
        let hi = -1;
        for (let b = 0; b < len; b++)
          if (alpha[at(a, b)]) {
            if (lo < 0) lo = b;
            hi = b;
          }
        if (lo >= 0) for (let b = lo; b <= hi; b++) alpha[at(a, b)] = 255;
      }
    };
    span(w, h, (x, y) => y * w + x);
    span(h, w, (y, x) => y * w + x);
  }
  const soft = blur(alpha, w, h);
  for (let p = 0; p < n; p++) {
    const a = Math.min(255, Math.max(0, (soft[p] - 110) * 2)); // pulls the edge in by about half a pixel
    d[p * 4 + 3] = a;
    // remove the backdrop's tint from half-transparent edge pixels
    if (a > 0 && a < 255)
      for (let k = 0; k < 3; k++) {
        const t = Math.max(0.35, a / 255);
        d[p * 4 + k] = Math.min(255, Math.max(0, (d[p * 4 + k] - (1 - t) * bg[k]) / t));
      }
  }
  let [x0, y0, x1, y1] = [w, h, -1, -1];
  for (let p = 0; p < n; p++)
    if (d[p * 4 + 3] > 1) {
      const x = p % w;
      const y = (p - x) / w;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/** Small gaussian (sigma 0.8), rows then columns. */
function blur(a: Uint8Array, w: number, h: number) {
  const kernel = [-2, -1, 0, 1, 2].map((i) => Math.exp((-i * i) / 1.28));
  const sum = kernel.reduce((s, v) => s + v, 0);
  const pass = (from: ArrayLike<number>, dx: number, dy: number) => {
    const to = new Float32Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let v = 0;
        for (let i = -2; i <= 2; i++) {
          const cx = Math.min(w - 1, Math.max(0, x + i * dx));
          const cy = Math.min(h - 1, Math.max(0, y + i * dy));
          v += from[cy * w + cx] * kernel[i + 2];
        }
        to[y * w + x] = v / sum;
      }
    return to;
  };
  return pass(pass(a, 1, 0), 0, 1);
}
