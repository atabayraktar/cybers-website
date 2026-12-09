import { describe, expect, it } from "vitest";
import { inkToIndex, RAMP, renderModel, rotation, surfaceInk } from "./rasterize";
import { sdSphere, type Model } from "./sdf";
import { createBodies, stepBodies } from "./scene";
import { MODELS } from "./models";

const sphere: Model = { bound: 1.2, tilt: 0, sdf: (x, y, z) => sdSphere(x, y, z, 1) };
const grid = (m: Model, cols = 25, rows = 13, invert = false) => {
  const out = new Int8Array(cols * rows);
  renderModel(m, rotation(0, m.tilt), cols, rows, out, invert);
  return { out, cols, rows, at: (i: number, j: number) => out[j * cols + i] };
};

describe("luminance ramp", () => {
  it("maps ink to ramp indices, never blank for a covered cell", () => {
    expect(inkToIndex(0)).toBe(0);
    expect(inkToIndex(1)).toBe(RAMP.length - 1);
    expect(inkToIndex(0.5)).toBeGreaterThan(inkToIndex(0.2));
  });
  it("lit side is denser than the shadow side in both ink modes", () => {
    for (const inv of [false, true])
      expect(surfaceInk(-0.45, 0.6, 0.66, inv)).toBeGreaterThan(surfaceInk(0.5, -0.7, 0.5, inv));
  });
});

describe("rasterizer", () => {
  it("renders a sphere as a round, lit-from-upper-left blob", () => {
    const g = grid(sphere);
    expect(g.at(12, 6)).toBeGreaterThan(0);
    expect(g.at(0, 0)).toBe(-1);
    expect(g.at(24, 12)).toBe(-1);
    expect(g.at(8, 4)).toBeGreaterThan(g.at(16, 9));
    const covered = Array.from(g.out).filter((v) => v > 0).length;
    expect(covered).toBeGreaterThan(g.cols * g.rows * 0.4);
    expect(covered).toBeLessThan(g.cols * g.rows * 0.8);
  });
  it("every model produces a non-trivial silhouette", () => {
    for (const m of MODELS) {
      const g = grid(m, 40, 20);
      const covered = Array.from(g.out).filter((v) => v > 0).length;
      expect(covered).toBeGreaterThan(40 * 20 * 0.15);
    }
  });
});

describe("scene", () => {
  it("is deterministic per seed", () => {
    expect(createBodies(7, 8, 1200, 700)).toEqual(createBodies(7, 8, 1200, 700));
    expect(createBodies(7, 8, 1200, 700)).not.toEqual(createBodies(8, 8, 1200, 700));
  });
  it("pushes bodies away from the pointer and keeps them inside the walls", () => {
    const [b] = createBodies(3, 1, 1000, 600);
    const start = { ...b };
    const pointer = { x: b.x - 40, y: b.y, radius: 200 };
    for (let i = 0; i < 30; i++) stepBodies([b], 1 / 60, 1000, 600, pointer);
    expect(b.x - start.x).toBeGreaterThan(5);
    for (let i = 0; i < 2000; i++) stepBodies([b], 1 / 60, 1000, 600, null);
    expect(b.x).toBeGreaterThanOrEqual(b.r);
    expect(b.x).toBeLessThanOrEqual(1000 - b.r);
    expect(b.y).toBeGreaterThanOrEqual(b.r);
    expect(b.y).toBeLessThanOrEqual(600 - b.r);
  });
});
