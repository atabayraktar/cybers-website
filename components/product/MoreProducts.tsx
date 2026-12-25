"use client";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { ScrambleText } from "@/components/ui/ScrambleText";
import type { Product } from "@/lib/api/types";

/** Tablets held upright: fills the height a short product page leaves above the footer. */
export function MoreProducts({ products }: { products: Product[] }) {
  if (products.length === 0) return null;
  return (
    <section className="hidden pt-14 tall:block">
      <h2 className="mb-6 font-display text-4xl leading-none">
        <ScrambleText text="diğer ürünler" trigger="inView" />
      </h2>
      <ProductGrid products={products} emptyText="" />
    </section>
  );
}
