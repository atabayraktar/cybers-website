import type { Product } from "@/lib/api/types";
import { EmptyState } from "./EmptyState";
import { gridSlots } from "@/lib/theme/slots";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products, emptyText }: { products: Product[]; emptyText: string }) {
  const slots = gridSlots(products.map((p) => p.id));
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 min-[1800px]:grid-cols-5">
      {products.length === 0 ? (
        <EmptyState text={emptyText} />
      ) : (
        products.map((p, i) => <ProductCard key={p.id} product={p} slot={slots[i]} />)
      )}
    </ul>
  );
}
