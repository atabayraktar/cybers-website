"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import type { Category, Product } from "@/lib/api/types";
import { filterProducts, parseQuery } from "@/lib/shop/query";
import { useFavorites } from "@/lib/store/favorites";
import { useAdminData } from "@/lib/store/adminSync";
import { useHydrated } from "@/lib/store/catalog";
import { CategoryList } from "./CategoryList";
import { FilterBar } from "./FilterBar";
import { ProductGrid } from "./ProductGrid";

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
  const router = useRouter();
  const pathname = usePathname();
  const favIds = useFavorites((s) => s.ids);
  useHydrated();
  const query = useMemo(() => parseQuery(Object.fromEntries(sp)), [sp]);
  const list = useMemo(
    () => filterProducts(products, query, favIds, categories),
    [products, query, favIds, categories],
  );

  const setParam = (key: string, value?: string) => {
    const next = new URLSearchParams(sp.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[13rem_1fr] lg:gap-10">
      <CategoryList
        categories={categories}
        active={query.kategori}
        onSelect={(slug) => setParam("kategori", slug)}
      />
      <div className="flex flex-col gap-6">
        <FilterBar query={query} onChange={setParam} />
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
