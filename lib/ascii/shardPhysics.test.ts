import { describe, expect, it } from "vitest";
import { stepShards, type ShardBody } from "./shardPhysics";

const body = (): ShardBody => ({ hx: 100, hy: 100, x: 100, y: 100, vx: 0, vy: 0, hw: 10, hh: 10 });
const run = (b: ShardBody, n: number, p: Parameters<typeof stepShards>[4]) => {
  for (let i = 0; i < n; i++) stepShards([b], 1 / 60, 200, 200, p);
};

describe("stepShards", () => {
  it("pushes a shard away from the pointer", () => {
    const b = body();
    run(b, 10, { x: 80, y: 100, radius: 120 });
    expect(b.x).toBeGreaterThan(100);
  });
  it("springs back home and settles once the pointer is gone", () => {
    const b = body();
    run(b, 20, { x: 80, y: 100, radius: 120 });
    run(b, 600, null);
    expect(Math.hypot(b.x - 100, b.y - 100)).toBeLessThan(0.5);
    expect(stepShards([b], 1 / 60, 200, 200, null)).toBe(false);
  });
  it("keeps shards inside the walls", () => {
    const b = body();
    for (let i = 0; i < 120; i++) {
      stepShards([b], 1 / 60, 200, 200, { x: 60, y: 100, radius: 400 });
      expect(b.x).toBeGreaterThanOrEqual(b.hw);
      expect(b.x).toBeLessThanOrEqual(200 - b.hw);
    }
  });
});
