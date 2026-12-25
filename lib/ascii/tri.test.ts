import { describe, expect, it } from "vitest";
import { triMeshes } from "./tri";

describe("triangle meshes", () => {
  it("are finite, inside the unit sphere, with unit normals and valid indices", () => {
    for (const m of triMeshes()) {
      const n = m.pos.length / 3;
      expect(m.nor.length).toBe(m.pos.length);
      expect(m.ao.length).toBe(n);
      expect(m.idx.length % 3).toBe(0);
      let rmax = 0;
      for (let v = 0; v < n; v++) {
        const [x, y, z] = [m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]];
        expect(Number.isFinite(x + y + z)).toBe(true);
        rmax = Math.max(rmax, Math.hypot(x, y, z));
        expect(Math.hypot(m.nor[v * 3], m.nor[v * 3 + 1], m.nor[v * 3 + 2])).toBeCloseTo(1, 3);
      }
      expect(rmax).toBeLessThanOrEqual(1);
      expect(Math.max(...m.idx)).toBeLessThan(n);
    }
  });
});
