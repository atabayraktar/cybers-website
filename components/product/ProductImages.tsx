"use client";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, ViewTransition } from "react";
import { Lightbox } from "./Lightbox";
import { FavoriteButton } from "@/components/shop/FavoriteButton";
import type { Product } from "@/lib/api/types";
import { DETAIL_SIZES } from "@/lib/product/detailImage";
import { productSlot } from "@/lib/theme/slots";

const LG = "(min-width: 80rem)";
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
  onOpen,
}: {
  product: Product;
  i: number;
  priority?: boolean;
  morph: boolean;
  onOpen: (i: number) => void;
}) {
  const img = product.images[i];
  const frame = (
    <button
      type="button"
      aria-label={`${i + 1}. fotoğrafı tam ekran aç`}
      onClick={() => onOpen(i)}
      // every photo sits on the product's colour (shuffled per visit, same as its card)
      style={{ background: `var(--c-${productSlot(product.id)})` }}
      className={`relative block aspect-[4/5] w-full cursor-zoom-in ${product.stock === 0 ? "opacity-50 grayscale" : ""}`}
    >
      <Image
        src={img.src}
        alt={img.alt}
        fill
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        sizes={DETAIL_SIZES}
        className={img.transparent ? "object-contain p-[10%]" : "object-cover"}
      />
    </button>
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
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="hidden flex-col gap-4 lg:flex">
      {product.images.map((_, i) => (
        <Frame
          key={i}
          product={product}
          i={i}
          priority={i === 0}
          morph={lg === true}
          onOpen={setOpen}
        />
      ))}
      <Lightbox product={product} start={open} onClose={() => setOpen(null)} />
    </div>
  );
}

const arrow =
  "absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center bg-ink font-mono text-lg leading-none text-white transition-[background-color,color,opacity] duration-200 hover:bg-c2 hover:text-c2-on disabled:pointer-events-none disabled:opacity-0";

/** Below lg: native swipe gallery with arrows and a counter; the heart stays pinned to the corner. */
export function MobileGallery({ product }: { product: Product }) {
  const lg = useLg();
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const count = product.images.length;

  useEffect(() => {
    const el = ref.current!;
    const onScroll = () => setAt(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);
  const go = (i: number) => {
    const el = ref.current!;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="relative max-sm:-mx-(--gutter) sm:sticky sm:top-20 lg:hidden">
      <div
        ref={ref}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
        aria-label="Ürün görselleri"
      >
        {product.images.map((_, i) => (
          <div key={i} className="w-full shrink-0 snap-center snap-always">
            <Frame
              product={product}
              i={i}
              priority={i === 0}
              morph={lg === false}
              onOpen={setOpen}
            />
          </div>
        ))}
      </div>
      <Lightbox
        product={product}
        start={open}
        onClose={(i) => {
          setOpen(null);
          ref.current!.scrollTo({ left: i * ref.current!.clientWidth, behavior: "instant" });
        }}
      />
      <FavoriteButton
        id={product.id}
        name={product.name}
        className="absolute top-3 right-3 z-10 border-2 border-ink"
      />
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Önceki görsel"
            className={`${arrow} left-3`}
            disabled={at === 0}
            onClick={() => go(at - 1)}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Sonraki görsel"
            className={`${arrow} right-3`}
            disabled={at >= count - 1}
            onClick={() => go(at + 1)}
          >
            →
          </button>
          <span
            aria-live="polite"
            className="absolute bottom-3 left-3 z-10 bg-ink px-2 py-1 font-mono text-xs text-white tabular-nums"
          >
            {at + 1} / {count}
          </span>
        </>
      )}
    </div>
  );
}
