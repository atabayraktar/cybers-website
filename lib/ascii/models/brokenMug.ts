import { renderModel, rotation } from "../rasterize";
import { mug } from "./mug";

export type Shard = { text: string; cx: number; cy: number };

const SEEDS: readonly (readonly [number, number])[] = [
  [0.2, 0.25],
  [0.5, 0.15],
  [0.8, 0.3],
  [0.3, 0.7],
  [0.6, 0.6],
  [0.85, 0.75],
  [0.12, 0.9],
];

/** Raster the existing mug model once, then cut the cells into shards by nearest seed (Voronoi). */
export function mugShards(cols = 46, rows = 22): Shard[] {
  const out = new Int8Array(cols * rows);
  renderModel(mug, rotation(-0.35, mug.tilt), cols, rows, out, false);
  const ramp = " .:-=+*#%@";
  return SEEDS.map(([sx, sy], n) => {
    let sumX = 0,
      sumY = 0,
      count = 0;
    const lines: string[] = [];
    for (let j = 0; j < rows; j++) {
      let line = "";
      for (let i = 0; i < cols; i++) {
        const v = out[j * cols + i];
        const own =
          v >= 0 &&
          SEEDS.reduce(
            (best, s, k) => {
              const d = (s[0] - i / cols) ** 2 + ((s[1] - j / rows) * 0.5) ** 2;
              return d < best.d ? { d, k } : best;
            },
            { d: Infinity, k: -1 },
          ).k === n;
        line += own ? ramp[v] : " ";
        if (own) {
          sumX += i / cols;
          sumY += j / rows;
          count++;
        }
      }
      lines.push(line);
    }
    return { text: lines.join("\n"), cx: count ? sumX / count : sx, cy: count ? sumY / count : sy };
  });
}
