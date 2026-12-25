import type { Category } from "@/lib/api/types";
import { toggleSlug } from "@/lib/shop/query";
import { POOL_SIZE } from "@/lib/theme/palette";
import { chip, chipOn, chipRest, slotStyle } from "./Popover";

/** Tablets and desktop: every chip toggles, so several can be on; "Tüm ürünler" clears. */
export function CategoryList({
  categories,
  active,
  onChange,
}: {
  categories: Category[];
  active: string[];
  onChange: (slugs: string[]) => void;
}) {
  const all = [{ slug: undefined, name: "Tüm ürünler" }, ...categories];
  return (
    <nav
      aria-label="Kategoriler"
      // tablets: one row; phones get CategoryPicker instead
      className="-mx-(--gutter) hidden snap-x snap-mandatory scroll-px-(--gutter) gap-1 overflow-x-auto px-(--gutter) pb-1 [scrollbar-width:none] min-[700px]:flex land:hidden lg:mx-0 lg:snap-none lg:flex-col lg:items-start lg:overflow-visible lg:px-0"
    >
      {all.map((c, i) => {
        const on = c.slug ? active.includes(c.slug) : active.length === 0;
        return (
          <button
            key={c.slug ?? "all"}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(c.slug ? toggleSlug(active, c.slug) : [])}
            style={slotStyle((i * 3 + 2) % POOL_SIZE)}
            className={`${chip} shrink-0 snap-start max-lg:px-3 lg:justify-start ${on ? chipOn : chipRest}`}
          >
            {c.name}
          </button>
        );
      })}
    </nav>
  );
}
