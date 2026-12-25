import type { ComponentType } from "react";
import { pickSlot, cssVar } from "@/lib/theme/slots";
import type { StickerProps } from "./Sticker";
import { StickerPlacer } from "./StickerPlacer";

export type Spot = {
  s: ComponentType<StickerProps>;
  /** Tailwind position classes, relative to the nearest positioned ancestor. */
  at: string;
  size: number;
  /** Seeded angle slot 0-15 (--r-N). */
  angle: number;
  /** Preferred pool slot; nudged so it never equals `surface` or the previous spot. */
  slot?: number;
  /** Keep the sticker's own fixed colors (cats). */
  fixed?: boolean;
  /** Hide on phones; the rest shrink there. */
  desktop?: boolean;
};

/**
 * Decorative sticker scatter. Pointer-events-none and aria-hidden, so it never blocks taps or reading.
 * StickerPlacer then moves any sticker that would touch a heading or content into free space
 * (`pinned` skips that, for hand-composed scenes). `surface` is the pool slot of whatever sits underneath, a sticker never takes that color.
 */
export function Scatter({
  spots,
  surface,
  pinned,
}: {
  spots: Spot[];
  surface?: number | number[];
  pinned?: boolean;
}) {
  const under = surface === undefined ? [] : Array.isArray(surface) ? surface : [surface];
  const slots: number[] = [];
  spots.forEach((p, i) => {
    slots.push(pickSlot(p.slot ?? p.angle * 3 + i * 5 + 6, [...under, slots[i - 1] ?? -1]));
  });
  return (
    <>
      {spots.map((p, i) => {
        const Cmp = p.s;
        return (
          <span
            key={i}
            aria-hidden
            data-spot
            className={`pointer-events-none absolute z-0 ${pinned ? "" : "opacity-0 transition-opacity duration-300 data-placed:opacity-100"} ${p.at} max-sm:scale-[0.62] ${p.desktop ? "max-sm:hidden" : ""}`}
          >
            <Cmp size={p.size} angle={p.angle} {...(p.fixed ? {} : { color: cssVar(slots[i]) })} />
          </span>
        );
      })}
      {!pinned && <StickerPlacer />}
    </>
  );
}
