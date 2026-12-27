"use client";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/api/types";
import { useHydrated } from "@/lib/store/catalog";
import { gridSlots } from "@/lib/theme/slots";
import { EmptyState } from "./EmptyState";
import { ProductCard } from "./ProductCard";

const FIRST = 8;
const STEP = 12;
/** How far below the screen cards wake up, px. */
const AHEAD = 900;

/**
 * Every product is in the HTML, but on a first visit only the cards near the screen come alive (tilt,
 * scramble, heart); the rest are plain links that look the same and wake up well before they scroll in.
 * On in-site navigation all of them are live at once, so going back to a card can still morph.
 */
export function ProductGrid({
  products,
  emptyText,
  top,
}: {
  products: Product[];
  emptyText: string;
  /** The grid opens the page, so its first row is what people wait for. */
  top?: boolean;
}) {
  const slots = gridSlots(products.map((p) => p.id));
  const hydrated = useHydrated();
  const [live, setLive] = useState(hydrated ? Infinity : FIRST);
  const next = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const first = next.current;
    if (!first) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        // after a jump (End key, restored scroll) wake everything down to the screen in one go
        const cards = first.parentElement!.children;
        let n = live;
        while (n < cards.length && cards[n].getBoundingClientRect().top < innerHeight + AHEAD) n++;
        setLive(n + STEP);
      },
      { rootMargin: `1000000px 0px ${AHEAD}px 0px` },
    );
    io.observe(first);
    return () => io.disconnect();
  }, [live, products]);
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4 min-[1800px]:grid-cols-5">
      {products.length === 0 ? (
        <EmptyState text={emptyText} />
      ) : (
        products.map((p, i) => (
          <ProductCard
            key={p.id}
            ref={i === live ? next : undefined}
            product={p}
            slot={slots[i]}
            live={i < live}
            eager={top && i < 4}
          />
        ))
      )}
    </ul>
  );
}
