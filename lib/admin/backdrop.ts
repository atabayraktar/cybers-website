/** The flat studio colour behind a product, as hex: the median of the pixels along all four sides. */
export function backdrop(d: ArrayLike<number>, w: number, h: number, channels: 3 | 4 = 4): string {
  const edge: number[] = [];
  for (const o of [2, 5]) {
    for (let x = 0; x < w; x += 3) edge.push(o * w + x, (h - 1 - o) * w + x);
    for (let y = 0; y < h; y += 3) edge.push(y * w + o, y * w + w - 1 - o);
  }
  const median = (k: number) =>
    edge.map((p) => d[p * channels + k]).sort((a, b) => a - b)[edge.length >> 1];
  return `#${[0, 1, 2].map((k) => median(k).toString(16).padStart(2, "0")).join("")}`;
}
