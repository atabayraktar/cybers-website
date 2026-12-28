import { CARD_POOL_SIZE, POOL_SIZE } from "./palette";

/** Pool slots taken by the section surfaces (infobar, hero, showcase, contact, events, footer). */
export const SLOT = { infobar: 0, hero: 1, showcase: 2, contact: 3, events: 4, footer: 5 } as const;

/** computeTheme always parks the palest colour (close to the page ground) in the last slot. */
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
  { start = 0, step = 7, avoid = [] as readonly number[], size = POOL_SIZE } = {},
): number[] {
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    out.push(pickSlot(start + i * step, [...avoid, ...(i ? [out[i - 1]] : [])], size));
  }
  return out;
}

/* Product cards have a pool of their own, --p-N. */
const SAFE = Array.from({ length: CARD_POOL_SIZE }, (_, i) => i).filter((i) => i !== SLOT.showcase);

/**
 * One color per product, shared by card, showcase tile and detail image so the shared-element morph
 * never jumps color. Never equals the showcase section slot, so a tile can't blend into its section.
 */
export function productSlot(id: string): number {
  return gridAssigned.get(id) ?? baseSlot(id);
}

function baseSlot(id: string): number {
  const n = Number(id.replace(/\D/g, "")) || [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
  return SAFE[(n * 7) % SAFE.length];
}

/** Colours the shop grid last handed out, so the detail page and cart reuse a card's colour. */
const gridAssigned = new Map<string, number>();

/**
 * Slots for a product grid in display order: each card differs from the one before it and from the
 * cards above it at 2, 4 and 5 columns (i-2, i-4, i-5), so no two neighbours share a colour.
 */
export function gridSlots(ids: readonly string[]): number[] {
  const out: number[] = [];
  ids.forEach((id, i) => {
    const avoid = [1, 2, 4, 5].map((d) => out[i - d]).filter((s) => s !== undefined);
    const base = SAFE.indexOf(baseSlot(id));
    let slot = SAFE[base];
    for (let k = 0; k < SAFE.length && avoid.includes(slot); k++)
      slot = SAFE[(base + 7 * (k + 1)) % SAFE.length];
    out.push(slot);
    // client only: on the server the map would outlive the request and break hydration
    if (typeof window !== "undefined") gridAssigned.set(id, slot);
  });
  return out;
}

/** Hover slot: differs from the rest slot and from the surfaces around it. */
export const hoverSlot = (slot: number, avoid: readonly number[] = []) =>
  pickSlot(slot + 5, [slot, ...avoid]);

/** A product card's colour and its text colour. */
export const cardSlot = (slot: number) => ({ bg: `var(--p-${slot})`, on: `var(--p-${slot}-on)` });
export const cardHoverSlot = (slot: number, avoid: readonly number[] = []) =>
  cardSlot(pickSlot(slot + 5, [slot, ...avoid], CARD_POOL_SIZE));
