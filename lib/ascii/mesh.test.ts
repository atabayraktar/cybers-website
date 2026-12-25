import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { makeFrame, RAMP, renderMesh } from "./engine";
import { meshes } from "./mesh";

const NAMES = ["mug", "bowl", "plate", "tallMug", "vase", "slug", "wrinkledCup", "ashtray", "jug"];

const toText = (f: ReturnType<typeof makeFrame>) =>
  Array.from({ length: f.rows }, (_, y) =>
    Array.from({ length: f.cols }, (_, x) => {
      const v = f.ch[y * f.cols + x];
      return v ? RAMP[v - 1] : " ";
    }).join(""),
  );

describe("point-cloud meshes", () => {
  it("every mesh fits the unit sphere and has unit normals", () => {
    for (const m of meshes()) {
      expect(m.count).toBeGreaterThan(2000);
      for (let i = 0; i < m.count; i += 97) {
        const k = i * 3;
        expect(Math.hypot(m.p[k], m.p[k + 1], m.p[k + 2])).toBeLessThanOrEqual(1.0001);
        expect(Math.hypot(m.n[k], m.n[k + 1], m.n[k + 2])).toBeCloseTo(1, 3);
      }
    }
  });

  it("covers a solid silhouette with glyphs and shades the lit side denser (light ink)", () => {
    const f = makeFrame(44, 24);
    renderMesh(meshes()[4], 0.3, 0, 0, f, 0.5, false); // vase (MESH.vase), near side view
    const covered = Array.from(f.ch).filter((v) => v > 0).length;
    expect(covered).toBeGreaterThan(44 * 24 * 0.15);
    // light comes from upper left: compare mean level of left vs right half
    let l = 0, ln = 0, r = 0, rn = 0;
    for (let y = 0; y < f.rows; y++)
      for (let x = 0; x < f.cols; x++) {
        const v = f.ch[y * f.cols + x];
        if (!v) continue;
        if (x < f.cols / 2) { l += v; ln++; } else { r += v; rn++; }
      }
    expect(l / ln).toBeGreaterThan(r / rn);
  });

  it.skipIf(!process.env.ASCII_SHEET)("writes a model sheet", () => {
    const out: string[] = [];
    const views: [number, number, number][] = [
      [0.35, 0, 0.4],
      [0.2, 0.1, 1.8],
      [0.5, -0.15, 3.0],
    ];
    meshes().forEach((m, mi) => {
      const blocks = views.map(([a, b, c]) => {
        const f = makeFrame(60, 30);
        renderMesh(m, a, b, c, f, 0.5, false);
        return toText(f);
      });
      out.push(`--- ${NAMES[mi]} (${m.count} pts)`);
      for (let y = 0; y < 30; y++) out.push(blocks.map((b) => b[y]).join("  |  "));
    });
    writeFileSync(".pipeline/ascii-mesh-sheet.txt", out.join("\n"));
  });
});
