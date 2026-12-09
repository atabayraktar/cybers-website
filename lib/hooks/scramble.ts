/** Pure scramble logic (timing + frames). Deterministic, so SSR and client agree. */
export const SCRAMBLE_CHARS = "!<>-_\\/[]{}=+*^?#%&@░▒▓01";

export const scrambleDuration = (len: number) => Math.min(800, Math.max(350, 350 + len * 25));

const hash = (a: number, b: number) => {
  let h = Math.imul(a + 1, 0x9e3779b1) ^ Math.imul(b + 7, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return (h ^ (h >>> 13)) >>> 0;
};

export type ScramblePlan = { resolveAt: number; swaps: number }[];

export function buildPlan(text: string, duration: number): ScramblePlan {
  const chars = [...text];
  const n = Math.max(chars.length, 1);
  return chars.map((_, i) => ({
    resolveAt: duration * (0.3 + (0.7 * (i + 1)) / n),
    swaps: 2 + (hash(i, 0) % 5),
  }));
}

/** Text at time t ms: resolved chars on the left, random charset chars on the right. */
export function frameAt(text: string, plan: ScramblePlan, t: number): string {
  return [...text]
    .map((ch, i) => {
      if (ch === " " || t >= plan[i].resolveAt) return ch;
      const step = Math.floor((t / plan[i].resolveAt) * plan[i].swaps);
      return SCRAMBLE_CHARS[hash(i, step) % SCRAMBLE_CHARS.length];
    })
    .join("");
}
