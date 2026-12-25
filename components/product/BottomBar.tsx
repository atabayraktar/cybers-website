import type { Product } from "@/lib/api/types";
import { formatTL } from "@/lib/cart/calc";
import { AddToCart } from "./AddToCart";

export function BottomBar({ product }: { product: Product }) {
  return (
    <div
      data-bottom-bar
      className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-5 border-t-2 border-ink bg-page px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden"
    >
      {product.stock > 0 && (
        <span className="flex shrink-0 flex-col gap-1 font-mono text-[1.6rem] leading-none font-semibold tracking-tight tabular-nums">
          {formatTL(product.price)}
          {/* the full stock line is in the page above; here it would squeeze the button */}
          <span className="text-[11px] font-normal tracking-normal">
            {product.stock === 1 ? "tek parça" : `${product.stock} adet`}
          </span>
        </span>
      )}
      <AddToCart product={product} />
    </div>
  );
}
