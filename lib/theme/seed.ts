/**
 * Self-contained on purpose: `computeTheme` is serialized into the blocking head script
 * (see inline-script.ts), so it must not reference imports or outer variables.
 */
export type ThemeEntry = { bg: string; on: string };

export function computeTheme(seed: number, pool: ThemeEntry[]): Record<string, string> {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const order = pool.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  const names = ["infobar", "hero", "showcase", "contact", "events", "footer"];
  const vars: Record<string, string> = {};
  order.forEach((p, n) => {
    vars["--c-" + n] = pool[p].bg;
    vars["--c-" + n + "-on"] = pool[p].on;
  });
  names.forEach((name, n) => {
    vars["--c-" + name] = "var(--c-" + n + ")";
    vars["--c-" + name + "-on"] = "var(--c-" + n + "-on)";
  });
  for (let k = 0; k < 16; k++) vars["--r-" + k] = String(rand());
  return vars;
}

/** Seeded RNG for client code (sticker angles etc.). Same seed gives same sequence. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
