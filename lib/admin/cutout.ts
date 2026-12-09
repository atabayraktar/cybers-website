export type Rgb = [number, number, number];
export type CutStatus = "ok" | "unclear";

const dist = (d: Uint8ClampedArray, i: number, c: Rgb) =>
  Math.hypot(d[i] - c[0], d[i + 1] - c[1], d[i + 2] - c[2]);

/** Mean colour of a small patch in each corner; the photo has a plain backdrop when they agree. */
export function estimateBackground(
  d: Uint8ClampedArray,
  w: number,
  h: number,
): { color: Rgb; uniform: boolean } {
  const n = Math.max(2, Math.min(8, Math.floor(Math.min(w, h) / 20)));
  const patch = (x0: number, y0: number): Rgb => {
    const s: Rgb = [0, 0, 0];
    for (let y = y0; y < y0 + n; y++)
      for (let x = x0; x < x0 + n; x++) for (let k = 0; k < 3; k++) s[k] += d[(y * w + x) * 4 + k];
    return [s[0] / (n * n), s[1] / (n * n), s[2] / (n * n)];
  };
  const corners = [patch(0, 0), patch(w - n, 0), patch(0, h - n), patch(w - n, h - n)];
  const color = corners[0].map((_, k) => corners.reduce((a, c) => a + c[k], 0) / 4) as Rgb;
  const spread = Math.max(
    ...corners.map((c) => Math.hypot(c[0] - color[0], c[1] - color[1], c[2] - color[2])),
  );
  return { color, uniform: spread < 36 };
}

/**
 * Background mask (1 = background). Flood fill from every border pixel that matches the backdrop,
 * then enclosed backdrop-coloured areas that are big enough (a handle's hole) are cleared too.
 */
export function backgroundMask(
  d: Uint8ClampedArray,
  w: number,
  h: number,
  bg: Rgb,
  tol = 46,
): Uint8Array {
  const mask = new Uint8Array(w * h);
  const stack: number[] = [];
  const fill = (limit: number, minArea: number, seeds: number[]) => {
    const seen: number[] = [];
    const queue = [...seeds];
    for (const s of seeds) mask[s] = 2;
    while (queue.length) {
      const p = queue.pop()!;
      seen.push(p);
      const x = p % w,
        y = (p / w) | 0;
      for (const q of [
        x > 0 ? p - 1 : -1,
        x < w - 1 ? p + 1 : -1,
        y > 0 ? p - w : -1,
        y < h - 1 ? p + w : -1,
      ]) {
        if (q < 0 || mask[q] || dist(d, q * 4, bg) > limit) continue;
        mask[q] = 2;
        queue.push(q);
      }
    }
    const keep = seen.length >= minArea;
    for (const p of seen) mask[p] = keep ? 1 : 0;
  };
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) stack.push(y * w, y * w + w - 1);
  fill(
    tol,
    0,
    stack.filter((p) => dist(d, p * 4, bg) <= tol),
  );
  const minHole = Math.max(40, w * h * 0.004);
  for (let p = 0; p < w * h; p++)
    if (!mask[p] && dist(d, p * 4, bg) <= tol * 0.6) fill(tol * 0.6, minHole, [p]);
  return mask;
}

/** Clears the alpha of background pixels and softens the 1px edge so the cut is not jagged. */
export function applyMask(
  d: Uint8ClampedArray,
  w: number,
  h: number,
  mask: Uint8Array,
  bg: Rgb,
  tol = 46,
) {
  for (let p = 0; p < w * h; p++) {
    if (mask[p]) {
      d[p * 4 + 3] = 0;
      continue;
    }
    const x = p % w,
      y = (p / w) | 0;
    const edge =
      (x > 0 && mask[p - 1]) ||
      (x < w - 1 && mask[p + 1]) ||
      (y > 0 && mask[p - w]) ||
      (y < h - 1 && mask[p + w]);
    if (edge) {
      const t = Math.min(1, Math.max(0, (dist(d, p * 4, bg) - tol * 0.5) / (tol * 1.2)));
      d[p * 4 + 3] = Math.round(255 * Math.max(0.35, t));
    }
  }
}

const MAX_SIDE = 1100;
const load = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error("image"));
    img.src = src;
  });

/** Mock for the real cut-out service: canvas chroma/flood fill. Returns a transparent PNG data URL. */
export async function removeBackground(src: string): Promise<{ url: string; status: CutStatus }> {
  const img = await load(src);
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const { color, uniform } = estimateBackground(data.data, w, h);
  const mask = backgroundMask(data.data, w, h, color);
  let cleared = 0;
  for (const v of mask) cleared += v;
  const share = cleared / (w * h);
  applyMask(data.data, w, h, mask, color);
  ctx.putImageData(data, 0, 0);
  return {
    url: canvas.toDataURL("image/png"),
    status: uniform && share > 0.08 && share < 0.97 ? "ok" : "unclear",
  };
}
