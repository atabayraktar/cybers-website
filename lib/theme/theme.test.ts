import { describe, expect, it } from "vitest";
import { contrastRatio, onColor } from "./contrast";
import { PASTELS } from "./palette";
import { computeTheme, mulberry32 } from "./seed";
import { themeScript } from "./inline-script";

const pool = PASTELS.map(({ bg, on }) => ({ bg, on }));

describe("contrast", () => {
  it("gives every pool entry an on color with ratio >= 4.5", () => {
    for (const p of PASTELS) expect(contrastRatio(p.bg, p.on)).toBeGreaterThanOrEqual(4.5);
  });
  it("white on dark, black on light", () => {
    expect(onColor("#000000")).toBe("#fff");
    expect(onColor("#0001FC")).toBe("#fff");
    expect(onColor("#FFFFFF")).toBe("#000");
    expect(onColor("#BDF5D8")).toBe("#000");
  });
});

describe("palette mix", () => {
  it("has 16 distinct colors, the removed ones are gone", () => {
    expect(PASTELS).toHaveLength(16);
    expect(new Set(PASTELS.map((p) => p.bg)).size).toBe(16);
    for (const gone of ["#9BF06B", "#7FE8E0", "#E3FF9E", "#8C7BFF", "#FF6FB1", "#3FB8A8"])
      expect(PASTELS.some((p) => p.bg === gone)).toBe(false);
  });
  it("uses white text on the dark tones and black on the rest", () => {
    const on = Object.fromEntries(PASTELS.map((p) => [p.name, p.on]));
    for (const n of ["navy", "cornflower", "burgundy", "olive", "darkTeal"])
      expect(on[n]).toBe("#fff");
    for (const n of ["mint", "coral", "butter", "orange", "dustyRose", "mustard"])
      expect(on[n]).toBe("#000");
  });
});

describe("shuffle", () => {
  it("never puts equal colors next to each other (1000 seeds, incl. wrap)", () => {
    for (let seed = 0; seed < 1000; seed++) {
      const v = computeTheme(seed * 7919, pool);
      const row = pool.map((_, n) => v[`--c-${n}`]);
      expect(new Set(row).size).toBe(pool.length);
      row.forEach((c, i) => expect(c).not.toBe(row[(i + 1) % row.length]));
    }
  });
  it("gives the hero (slot 1) only light pastels, never cream (1000 seeds)", () => {
    const light = ["#BDF5D8", "#FF8A8A", "#FFF06B", "#C9B6FF", "#A8D8FF", "#FFC59E", "#FFB3E6"];
    const seen = new Set<string>();
    for (let seed = 0; seed < 1000; seed++) {
      const c = computeTheme(seed * 7919, pool)["--c-1"].toUpperCase();
      expect(light).toContain(c);
      seen.add(c);
    }
    expect(seen.size).toBe(light.length);
  });
  it("is deterministic per seed and differs between seeds", () => {
    expect(computeTheme(42, pool)).toEqual(computeTheme(42, pool));
    expect(computeTheme(42, pool)["--c-0"] + computeTheme(43, pool)["--c-1"]).toBeTruthy();
    expect(computeTheme(1, pool)).not.toEqual(computeTheme(2, pool));
  });
  it("seeds only the info bar and hero; the cream surfaces are left to globals.css", () => {
    const v = computeTheme(5, pool);
    expect(v["--c-infobar"]).toBe("var(--c-0)");
    expect(v["--c-hero"]).toBe("var(--c-1)");
    for (const s of ["showcase", "contact", "events", "footer"])
      expect(v[`--c-${s}`]).toBeUndefined();
  });
  it("inline script is self-contained and runs", () => {
    const root = { style: { setProperty() {} }, dataset: {} as Record<string, string> };
    new Function("document", themeScript)({ documentElement: root });
    expect(Number(root.dataset.seed)).not.toBeNaN();
  });
  it("inline script survives the Cloudflare bundler's __name wrapper", () => {
    // same wrapping the bundler does to inner functions
    const bundled = themeScript.replace(
      /(rand\s*=\s*)(\(\)\s*=>\s*\{[\s\S]*?4294967296;?\s*\})/,
      '$1__name($2, "rand")',
    );
    expect(bundled).toContain('"rand")');
    const root = { style: { setProperty() {} }, dataset: {} as Record<string, string> };
    new Function("document", bundled)({ documentElement: root });
    expect(root.dataset.seed).toBeDefined();
  });
});

describe("mulberry32", () => {
  it("is reproducible", () => {
    const a = mulberry32(9);
    const b = mulberry32(9);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});
