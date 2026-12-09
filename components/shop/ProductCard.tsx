"use client";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import type { Product } from "@/lib/api/types";
import { formatTL } from "@/lib/cart/calc";
import { hoverSlot, productSlot } from "@/lib/theme/slots";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { Tilt } from "@/components/ui/Tilt";
import { FavoriteButton } from "./FavoriteButton";

export function ProductCard({ product: p }: { product: Product }) {
  const slot = productSlot(p.id);
  const style = {
    "--rest": `var(--c-${slot})`,
    "--hover": `var(--c-${hoverSlot(slot)})`,
    "--on": `var(--c-${slot}-on)`,
  } as React.CSSProperties;
  const soldOut = p.stock === 0;
  return (
    <li className="relative">
      <Tilt>
        <Link
          href={`/shop/${p.slug}`}
          style={style}
          className={`group block rounded-(--r) bg-(--rest) text-(--on) transition-[background-color,scale,opacity] duration-200 hover:bg-(--hover) active:scale-[0.97] ${soldOut ? "opacity-60" : ""}`}
        >
          <ViewTransition name={`product-${p.id}`} share="morph" default="none">
            <div data-vt className={`relative aspect-[4/5] ${soldOut ? "grayscale" : ""}`}>
              <div
                data-tilt-target
                className={`absolute will-change-transform ${p.images[0].transparent ? "inset-0" : "inset-[7%] overflow-hidden rounded-(--r) shadow-[0_6px_0_rgb(0_0_0/0.12)]"}`}
              >
                <Image
                  src={p.images[0].src}
                  alt={p.images[0].alt}
                  fill
                  sizes="(min-width:1024px) 20vw, 50vw"
                  className={p.images[0].transparent ? "object-contain p-[12%]" : "object-cover"}
                />
              </div>
            </div>
          </ViewTransition>
          <div className="flex items-baseline justify-between gap-2 p-3 font-mono text-sm">
            <span className="min-w-0 truncate">{p.name}</span>
            <span className="shrink-0">
              <ScrambleText text={formatTL(p.price)} trigger="inView" />
            </span>
          </div>
        </Link>
      </Tilt>
      {soldOut && (
        <span className="pointer-events-none absolute bottom-14 left-3 z-10 -rotate-6 rounded-full border-2 border-ink bg-white px-3 py-1 font-mono text-xs text-ink">
          <ScrambleText text="tükendi" trigger="inView" />
        </span>
      )}
      <FavoriteButton id={p.id} name={p.name} className="absolute right-2 top-2" />
    </li>
  );
}
