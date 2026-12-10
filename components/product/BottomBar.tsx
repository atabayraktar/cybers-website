import type { Product } from "@/lib/api/types";
import { formatTL } from "@/lib/cart/calc";
import { AddToCart } from "./AddToCart";
import { StockNote } from "./StockNote";

export function BottomBar({ product }: { product: Product }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t-2 border-ink bg-page px-4 py-3 lg:hidden">
      {product.stock > 0 && (
        <span className="flex shrink-0 flex-col font-mono text-sm leading-tight">
          {formatTL(product.price)}
          <StockNote stock={product.stock} className="text-[11px]" />
        </span>
      )}
      <AddToCart product={product} />
    </div>
  );
}
