import { describe, expect, it } from "vitest";
import { contrastRatio, onColor } from "./contrast";
import { PASTELS, SURFACES } from "./palette";
import { computeTheme, mulberry32 } from "./seed";
import { themeScript } from "./inline-script";

const cards = PASTELS.map(({ bg, on }) => ({ bg, on }));
const theme = (seed: number) => computeTheme(seed, SURFACES, cards);

describe("contrast", () => {
  it("gives every pool entry an on color with ratio >= 4.5", () => {
    for (const p of [...PASTELS, ...SURFACES])
      expect(contrastRatio(p.bg, p.on)).toBeGreaterThanOrEqual(4.5);
  });
  it("white on dark, black on light", () => {
    expect(onColor("#000000")).toBe("#fff");
    expect(onColor("#0001FC")).toBe("#fff");
    expect(onColor("#FFFFFF")).toBe("#000");
    expect(onColor("#BDF5D8")).toBe("#000");
  });
});

describe("palette mix", () => {
  it("makes the corner logo white on the five darkest heroes only", () => {
    const white = SURFACES.filter((s) => s.corner === "#fff").map((s) => s.bg);
    expect(white).toEqual(["#41452F", "#194018", "#212121", "#593E31", "#03557E"]);
  });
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
  it("hands out every colour once, cards apart from the rest (1000 seeds)", () => {
    for (let seed = 0; seed < 1000; seed++) {
      const v = theme(seed * 7919);
      const got = (p: string, n: number) => Array.from({ length: n }, (_, i) => v[`--${p}-${i}`]);
      expect(new Set(got("c", 20))).toEqual(new Set(SURFACES.map((s) => s.bg)));
      expect(new Set(got("p", 16))).toEqual(new Set(PASTELS.map((s) => s.bg)));
      expect(v["--c-19"]).toBe("#ECEDE8");
      expect(v["--p-15"]).toBe("#F2EAD3");
    }
  });
  it("gives the hero any of the 20, with its own logo colour, never the info bar's (2000 seeds)", () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 2000; seed++) {
      const v = theme(seed * 7919);
      const pair = SURFACES.find((s) => s.bg === v["--c-hero"])!;
      expect(v["--c-hero-on"]).toBe(pair.logo);
      expect(v["--c-hero-corner"]).toBe(pair.corner);
      expect(v["--c-0"]).not.toBe(pair.bg);
      seen.add(pair.bg);
    }
    expect(seen.size).toBe(20);
  });
  it("is deterministic per seed and differs between seeds", () => {
    expect(theme(42)).toEqual(theme(42));
    expect(theme(42)["--c-0"] + theme(43)["--c-1"]).toBeTruthy();
    expect(theme(1)).not.toEqual(theme(2));
  });
  it("seeds only the info bar and hero; the cream surfaces are left to globals.css", () => {
    const v = theme(5);
    expect(v["--c-infobar"]).toBe("var(--c-0)");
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
