import { formatTL } from "@/lib/cart/calc";
import { ScrambleText } from "@/components/ui/ScrambleText";

/**
 * Name + price footer shared by the shop and showcase cards.
 * Name: Geist 500, up to two lines (always reserves two so a row of cards lines up).
 * Price: a small INK tape label in mono, the same language as the menu blocks.
 */
export function CardMeta({ name, price }: { name: string; price: number }) {
  return (
    <div className="flex items-start justify-between gap-3 px-3 pt-1 pb-3 sm:px-4 sm:pb-4">
      <h3 className="line-clamp-2 min-h-[2lh] min-w-0 text-sm leading-snug font-medium text-pretty sm:text-[15px]">
        {name}
      </h3>
      <span className="shrink-0 rounded-(--r) bg-ink px-2 py-1 font-mono text-xs leading-none font-medium tracking-[0.02em] text-page tabular-nums sm:text-[13px]">
        <ScrambleText text={formatTL(price)} trigger="inView" />
      </span>
    </div>
  );
}
