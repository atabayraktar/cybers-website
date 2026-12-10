import type { Category } from "@/lib/api/types";
import { POOL_SIZE } from "@/lib/theme/palette";
import { chip, chipOn, chipRest, slotStyle } from "./Popover";

export function CategoryList({
  categories,
  active,
  onSelect,
}: {
  categories: Category[];
  active?: string;
  onSelect: (slug?: string) => void;
}) {
  const all = [{ slug: undefined, name: "Tüm ürünler" }, ...categories];
  return (
    <nav
      aria-label="Kategoriler"
      // phones: an edge-to-edge swipe row that snaps chip by chip
      className="-mx-(--gutter) flex snap-x snap-mandatory scroll-px-(--gutter) gap-1 overflow-x-auto px-(--gutter) pb-1 [scrollbar-width:none] lg:mx-0 lg:snap-none lg:flex-col lg:items-start lg:overflow-visible lg:px-0"
    >
      {all.map((c, i) => (
        <button
          key={c.slug ?? "all"}
          type="button"
          aria-current={active === c.slug ? "true" : undefined}
          onClick={() => onSelect(c.slug)}
          style={slotStyle((i * 3 + 2) % POOL_SIZE)}
          className={`${chip} shrink-0 snap-start lg:justify-start ${active === c.slug ? chipOn : chipRest}`}
        >
          {c.name}
        </button>
      ))}
    </nav>
  );
}
