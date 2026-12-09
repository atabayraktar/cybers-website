import { writeFileSync } from "node:fs";
import { describe, it } from "vitest";
import { RAMP, renderModel, rotation } from "./rasterize";
import { MODELS } from "./models";

const NAMES = ["wrinkledCup", "mug", "bowl", "slug", "vase", "plate", "ashtray"];
const COLS = 48;
const ROWS = 28;

/** Model sheet: `ASCII_SHEET=1 npx vitest run lib/ascii/sheet.test.ts` writes .pipeline/ascii-sheet.txt */
describe.skipIf(!process.env.ASCII_SHEET)("model sheet", () => {
  it("prints every model, two yaws, both ink modes", () => {
    const out: string[] = [];
    const g = new Int8Array(COLS * ROWS);
    const t0 = performance.now();
    for (const invert of [false, true]) {
      out.push(
        `==== ${invert ? "dark ink on light (shadow dense)" : "light ink on dark (lit dense)"} ====`,
      );
      MODELS.forEach((m, mi) => {
        for (const yaw of m.swing ? [0.4, -0.4] : [0.6, 2.6]) {
          renderModel(m, rotation(yaw, m.tilt), COLS, ROWS, g, invert);
          out.push(`-- ${NAMES[mi]} yaw ${yaw}`);
          for (let j = 0; j < ROWS; j++) {
            let line = "";
            for (let i = 0; i < COLS; i++) line += RAMP[Math.max(0, g[j * COLS + i])];
            out.push(line.trimEnd());
          }
        }
      });
    }
    out.push(`render ms (28 renders): ${(performance.now() - t0).toFixed(0)}`);
    writeFileSync(".pipeline/ascii-sheet.txt", out.join("\n"));
  });
});
