import type { Product } from "@/lib/api/types";
import { EmptyState } from "./EmptyState";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products, emptyText }: { products: Product[]; emptyText: string }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 min-[1800px]:grid-cols-5">
      {products.length === 0 ? (
        <EmptyState text={emptyText} />
      ) : (
        products.map((p) => <ProductCard key={p.id} product={p} />)
      )}
    </ul>
  );
}
