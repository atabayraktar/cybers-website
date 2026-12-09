import type { Category } from "@/lib/api/types";

const item =
  "inline-flex min-h-11 items-center rounded-(--r) border-2 border-ink px-4 font-mono text-sm transition-colors duration-200 hover:bg-c2";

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
      className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible"
    >
      {all.map((c) => (
        <button
          key={c.slug ?? "all"}
          type="button"
          aria-current={active === c.slug ? "true" : undefined}
          onClick={() => onSelect(c.slug)}
          className={`${item} shrink-0 whitespace-nowrap lg:justify-start ${active === c.slug ? "bg-ink text-page hover:bg-ink" : ""}`}
        >
          {c.name}
        </button>
      ))}
    </nav>
  );
}
