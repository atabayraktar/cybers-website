import { POOL_SIZE } from "./palette";

/** Pool slots taken by the section surfaces (infobar, hero, showcase, contact, events, footer). */
export const SLOT = { infobar: 0, hero: 1, showcase: 2, contact: 3, events: 4, footer: 5 } as const;

/** computeTheme always parks the cream pastel (close to the page ground) in the last slot. */
export const CREAM_SLOT = POOL_SIZE - 1;

/** First slot at or after `preferred` (wrapping) that is not in `avoid`. */
export function pickSlot(
  preferred: number,
  avoid: readonly number[] = [],
  size = POOL_SIZE,
): number {
  for (let k = 0; k < size; k++) {
    const c = (((preferred + k) % size) + size) % size;
    if (!avoid.includes(c)) return c;
  }
  return preferred % size;
}

/** `count` slots stepping by `step` from `start`; each differs from its predecessor and from `avoid`. */
export function pickSlots(
  count: number,
  { start = 0, step = 5, avoid = [] as readonly number[], size = POOL_SIZE } = {},
): number[] {
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    out.push(pickSlot(start + i * step, [...avoid, ...(i ? [out[i - 1]] : [])], size));
  }
  return out;
}

const SAFE = Array.from({ length: POOL_SIZE }, (_, i) => i).filter((i) => i !== SLOT.showcase);

/**
 * One color per product, shared by card, showcase tile and detail image so the shared-element morph
 * never jumps color. Never equals the showcase section slot, so a tile can't blend into its section.
 */
export function productSlot(id: string): number {
  const n = Number(id.replace(/\D/g, "")) || [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
  return SAFE[(n * 7) % SAFE.length];
}

/** Hover slot: differs from the rest slot and from the surfaces around it. */
export const hoverSlot = (slot: number, avoid: readonly number[] = []) =>
  pickSlot(slot + 5, [slot, ...avoid]);

export const cssVar = (slot: number) => `var(--c-${slot})`;
export const cssOn = (slot: number) => `var(--c-${slot}-on)`;
