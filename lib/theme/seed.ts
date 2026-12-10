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
  // the cream pastel is near the page ground, so it always sits in the last slot (CREAM_SLOT in slots.ts)
  // where colour-on-cream surfaces such as the event boxes can skip it
  const cream = pool.findIndex((e) => e.bg.toLowerCase() === "#f2ead3");
  if (cream >= 0) {
    const at = order.indexOf(cream);
    order[at] = order[order.length - 1];
    order[order.length - 1] = cream;
  }
  // the hero (slot 1) only gets a light pastel (client, 2026-12-10): swap one in when the shuffle put a
  // dark or saturated colour there. Cream is too close to the page ground to count. Other slots stay random.
  const lum = (hex: string) => {
    const c = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const light = (p: number) => p !== cream && lum(pool[p].bg) > 0.35;
  if (!light(order[1])) {
    const k = order.findIndex((p, i) => i > 1 && i < order.length - 1 && light(p));
    if (k > 1) {
      const tmp = order[1];
      order[1] = order[k];
      order[k] = tmp;
    }
  }
  // only the info bar (slot 0) and hero (slot 1) are seeded; showcase, contact, events and footer stay
  // the fixed cream set in globals.css (client, 2026-12-09). All slots keep pool colours for other uses.
  const vars: Record<string, string> = {};
  order.forEach((p, n) => {
    vars["--c-" + n] = pool[p].bg;
    vars["--c-" + n + "-on"] = pool[p].on;
  });
  vars["--c-infobar"] = "var(--c-0)";
  vars["--c-infobar-on"] = "var(--c-0-on)";
  vars["--c-hero"] = "var(--c-1)";
  vars["--c-hero-on"] = "var(--c-1-on)";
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
