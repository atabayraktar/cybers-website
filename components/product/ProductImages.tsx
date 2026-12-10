"use client";
import Image from "next/image";
import { useSyncExternalStore, ViewTransition } from "react";
import type { Product } from "@/lib/api/types";
import { DETAIL_SIZES } from "@/lib/product/detailImage";
import { pickSlot, productSlot } from "@/lib/theme/slots";

const LG = "(min-width: 64rem)";
/** Desktop column and mobile swiper are both mounted; only the visible one may own the shared morph name. */
function useLg() {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(LG);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(LG).matches,
    () => null,
  );
}

function Frame({
  product,
  i,
  priority,
  morph,
}: {
  product: Product;
  i: number;
  priority?: boolean;
  morph: boolean;
}) {
  const img = product.images[i];
  const frame = (
    <div
      style={{
        background: `var(--c-${i === 0 ? productSlot(product.id) : pickSlot(productSlot(product.id) + i * 3, [productSlot(product.id), 2])})`,
      }}
      className={`relative aspect-[4/5] ${product.stock === 0 ? "opacity-50 grayscale" : ""}`}
    >
      <Image
        src={img.src}
        alt={img.alt}
        fill
        priority={priority}
        sizes={DETAIL_SIZES}
        className={img.transparent ? "object-contain p-[10%]" : "object-cover"}
      />
    </div>
  );
  return i === 0 && morph ? (
    <ViewTransition name={`product-${product.id}`} share="morph" default="none">
      {frame}
    </ViewTransition>
  ) : (
    frame
  );
}

export function DesktopImages({ product }: { product: Product }) {
  const lg = useLg();
  return (
    <div className="hidden flex-col gap-4 lg:flex">
      {product.images.map((_, i) => (
        <Frame key={i} product={product} i={i} priority={i === 0} morph={lg === true} />
      ))}
    </div>
  );
}

/** Pure CSS swipe gallery. */
export function MobileGallery({ product }: { product: Product }) {
  const lg = useLg();
  return (
    <div
      className="-mx-(--gutter) flex snap-x snap-mandatory overflow-x-auto lg:hidden"
      aria-label="Ürün görselleri"
    >
      {product.images.map((_, i) => (
        <div key={i} className="w-full shrink-0 snap-center">
          <Frame product={product} i={i} priority={i === 0} morph={lg === false} />
        </div>
      ))}
    </div>
  );
}
