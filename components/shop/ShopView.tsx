"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useMemo, useSyncExternalStore } from "react";
import type { Category, Product } from "@/lib/api/types";
import { filterProducts, parseQuery } from "@/lib/shop/query";
import { useFavorites } from "@/lib/store/favorites";
import { useAdminData } from "@/lib/store/adminSync";
import { useHydrated } from "@/lib/store/catalog";
import { CategoryList } from "./CategoryList";
import { CategoryPicker } from "./CategoryPicker";
import { FilterBar } from "./FilterBar";
import { ProductGrid } from "./ProductGrid";

const FILTER_EVENT = "shop:filter";
const subscribe = (cb: () => void) => {
  window.addEventListener(FILTER_EVENT, cb);
  return () => window.removeEventListener(FILTER_EVENT, cb);
};

/** Marks the page for a moment so the transition the URL change starts plays no animation (globals.css). */
let still: ReturnType<typeof setTimeout> | undefined;
function holdPageStill() {
  const root = document.documentElement;
  root.dataset.filtering = "";
  clearTimeout(still);
  still = setTimeout(() => delete root.dataset.filtering, 500);
}

export function ShopView({
  products: serverProducts,
  categories: serverCategories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const all = useAdminData(serverProducts, (s) => s.products);
  const cats = useAdminData(serverCategories, (s) => s.categories);
  const products = useMemo(() => all.filter((p) => p.published), [all]);
  const categories = useMemo(() => [...cats].sort((a, b) => a.order - b.order), [cats]);
  const sp = useSearchParams();
  const pathname = usePathname();
  const favIds = useFavorites((s) => s.ids);
  useHydrated();
  /* Read from the address bar, not from `sp`: that one updates in a React transition, which is a
     beat late. `sp` still re-renders us on real navigations. */
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search.slice(1),
    () => sp.toString(),
  );
  const query = useMemo(
    () => parseQuery(Object.fromEntries(new URLSearchParams(search))),
    [search],
  );
  const list = useMemo(
    () => filterProducts(products, query, favIds, categories),
    [products, query, favIds, categories],
  );

  const bounds = useMemo((): [number, number] => {
    const prices = products.map((p) => p.price);
    if (!prices.length) return [0, 1000];
    return [Math.floor(Math.min(...prices) / 50) * 50, Math.ceil(Math.max(...prices) / 50) * 50];
  }, [products]);

  const setParams = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const qs = next.toString();
    if (qs === new URLSearchParams(window.location.search).toString()) return;
    // filtering is client-side: update the URL without a navigation, so it is instant and never reloads
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
    holdPageStill();
    window.dispatchEvent(new Event(FILTER_EVENT));
  };

  const setCategories = (slugs: string[]) => setParams({ kategori: slugs.join(",") });

  return (
    // sticky offsets sit just under the info bar, level with the fixed header icons
    <div className="grid gap-6 max-sm:gap-2 land:gap-2 lg:grid-cols-[13rem_1fr] lg:gap-10">
      {/* min-w-0: grid items default to min-content width, so the category row would stretch the page */}
      <div className="min-w-0 lg:sticky lg:top-[calc(var(--infobar-h)+0.75rem)] lg:self-start">
        <CategoryList categories={categories} active={query.kategori} onChange={setCategories} />
        <CategoryPicker
          categories={categories}
          active={query.kategori}
          countFor={(kategori) =>
            filterProducts(products, { ...query, kategori }, favIds, categories).length
          }
          onChange={setCategories}
        />
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <div className="z-20 bg-page lg:sticky lg:top-(--infobar-h) lg:-mx-2 lg:px-2 lg:pt-3 lg:pb-3">
          <FilterBar query={query} onChange={setParams} bounds={bounds} count={list.length} />
        </div>
        <ProductGrid
          products={list}
          emptyText={
            query.favoriler
              ? "henüz favorin yok. kalbe bas, buraya gelsin."
              : "bu filtreyle ürün yok."
          }
        />
      </div>
    </div>
  );
}
