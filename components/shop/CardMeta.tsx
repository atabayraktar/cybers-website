import { formatTL } from "@/lib/cart/calc";
import { ScrambleText } from "@/components/ui/ScrambleText";

/**
 * Name + price footer shared by the shop and showcase cards.
 * Name: Geist 500, up to two lines (always reserves two so a row of cards lines up).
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
    // narrow cards (four across on small tablets and sideways phones) stack the price under the name
    <div className="@container">
      <div className="flex flex-col items-start gap-1.5 px-3 pt-1 pb-3 @min-[12rem]:flex-row @min-[12rem]:justify-between @min-[12rem]:gap-3 @min-[14rem]:px-4 @min-[14rem]:pb-4">
        <h3 className="line-clamp-2 min-h-[2lh] min-w-0 text-sm leading-snug font-medium text-pretty @min-[14rem]:text-[15px]">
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
