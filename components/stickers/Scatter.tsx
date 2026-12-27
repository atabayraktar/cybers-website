import { Sticker, type StickerName } from "./Sticker";
import { StickerPlacer } from "./StickerPlacer";

export type Spot = {
  s: StickerName;
  /** Tailwind position classes, relative to the nearest positioned ancestor. */
  at: string;
  size: number;
  /** Seeded angle slot 0-15 (--r-N). */
  angle: number;
  /** Hide on phones; the rest shrink there. */
  desktop?: boolean;
};

/**
 * Decorative sticker scatter. Pointer-events-none and aria-hidden, so it never blocks taps or reading.
 * StickerPlacer then moves any sticker that would touch a heading or content into free space
 * (`pinned` skips that, for hand-composed scenes).
 */
export function Scatter({ spots, pinned }: { spots: Spot[]; pinned?: boolean }) {
  return (
    <>
      {spots.map((p, i) => (
        <span
          key={i}
          aria-hidden
          data-spot
          className={`pointer-events-none absolute z-0 ${pinned ? "" : "opacity-0 transition-opacity duration-300 data-placed:opacity-100"} ${p.at} max-sm:scale-[0.62] ${p.desktop ? "max-sm:hidden" : ""}`}
        >
          <Sticker name={p.s} size={p.size} angle={p.angle} />
        </span>
      ))}
      {!pinned && <StickerPlacer />}
    </>
  );
}
