import { formatTL } from "@/lib/cart/calc";
import { ScrambleText } from "@/components/ui/ScrambleText";

/**
 * Name + price footer shared by the shop and showcase cards.
 * Name: the logo-like face, up to two lines (always reserves two so a row of cards lines up).
 * Price: a small INK tape label in mono, the same language as the menu blocks.
 */
export function CardMeta({
  name,
  price,
  still,
}: {
  name: string;
  price: number;
  /** Plain text, no scramble (cards that are not live yet). */
  still?: boolean;
}) {
  return (
    // the price sits under the name: the wide name face needs the whole card to stay on two lines
    <div className="@container">
      <div className="flex flex-col items-start gap-1.5 px-3 pt-1 pb-3 @min-[14rem]:px-4 @min-[14rem]:pb-4">
        <h3 className="line-clamp-2 min-h-[2lh] min-w-0 font-name text-xs leading-snug font-bold tracking-[-0.01em] text-pretty @min-[14rem]:text-[15px]">
          {still ? (
            <span className="relative inline-block align-bottom">{name}</span>
          ) : (
            <ScrambleText text={name} trigger="inView" />
          )}
        </h3>
        <span className="shrink-0 rounded-(--r) bg-ink px-2 py-1 font-mono text-xs leading-none font-medium tracking-[0.02em] text-page tabular-nums @min-[14rem]:text-[13px]">
          {still ? formatTL(price) : <ScrambleText text={formatTL(price)} trigger="inView" />}
        </span>
      </div>
    </div>
  );
}
