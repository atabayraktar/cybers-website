/**
 * Self-contained on purpose: `computeTheme` is serialized into the blocking head script
 * (see inline-script.ts), so it must not reference imports or outer variables.
 */
export type ThemeEntry = { bg: string; on: string };
export type SurfaceEntry = ThemeEntry & { logo: string; corner: string };

export function computeTheme(
  seed: number,
  surfaces: SurfaceEntry[],
  cards: ThemeEntry[],
): Record<string, string> {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // shuffled, with the colour closest to the page ground in the last slot (CREAM_SLOT in slots.ts),
  // where boxes that sit on that ground can skip it
  const shuffle = (pool: ThemeEntry[], pale: string) => {
    const order = pool.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }
    const p = pool.findIndex((e) => e.bg.toLowerCase() === pale);
    if (p >= 0) {
      order[order.indexOf(p)] = order[order.length - 1];
      order[order.length - 1] = p;
    }
    return order;
  };
  const vars: Record<string, string> = {};

  // the hero takes any of the surfaces, with that surface's own logo colour. Its colour sits in slot 1,
  // so the info bar (slot 0) never has the same one; the pale one keeps its last slot
  const hero = Math.floor(rand() * surfaces.length);
  const order = shuffle(surfaces, "#ecede8");
  const at = order.indexOf(hero);
  if (at < order.length - 1) {
    order[at] = order[1];
    order[1] = hero;
  }
  order.forEach((p, n) => {
    vars["--c-" + n] = surfaces[p].bg;
    vars["--c-" + n + "-on"] = surfaces[p].on;
  });
  // showcase, contact, events and footer stay the fixed cream set in globals.css (client, 2026-12-09)
  vars["--c-infobar"] = "var(--c-0)";
  vars["--c-infobar-on"] = "var(--c-0-on)";
  vars["--c-hero"] = surfaces[hero].bg;
  vars["--c-hero-on"] = surfaces[hero].logo;
  vars["--c-hero-corner"] = surfaces[hero].corner;

  shuffle(cards, "#f2ead3").forEach((p, n) => {
    vars["--p-" + n] = cards[p].bg;
    vars["--p-" + n + "-on"] = cards[p].on;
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
