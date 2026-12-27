"use client";
import Link from "next/link";
import { ViewTransition, type Ref } from "react";
import { ProductLink } from "@/components/product/ProductLink";
import { ProductPhoto } from "@/components/product/ProductPhoto";
import type { Product } from "@/lib/api/types";
import { cardColors } from "@/lib/theme/ground";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { Tilt } from "@/components/ui/Tilt";
import { CardMeta } from "./CardMeta";
import { FavoriteButton } from "./FavoriteButton";

export function ProductCard({
  product: p,
  slot,
  live = true,
  eager,
  ref,
}: {
  product: Product;
  slot?: number;
  /** false: same look, no behaviour yet (see ProductGrid). */
  live?: boolean;
  /** On screen right away: its photo is fetched first. */
  eager?: boolean;
  ref?: Ref<HTMLLIElement>;
}) {
  const style = cardColors(p, slot);
  const cover = p.images[0];
  const soldOut = p.stock === 0;
  const link = {
    href: `/shop/${p.slug}`,
    style,
    // sold out: a cut-out's ground fades and its text stays ink; a photo and its ground fade as one
    className: `group block rounded-(--r) transition-[background-color,color,scale] duration-200 hover:bg-(--hover) hover:text-(--hover-on) active:scale-[0.97] ${soldOut && !cover.bg ? "bg-[color-mix(in_srgb,var(--rest)_60%,var(--page-bg))] text-ink" : "bg-(--rest) text-(--on)"} ${soldOut && cover.bg ? "opacity-60 grayscale" : ""}`,
  };
  const photo = (
    <div
      data-vt
      className={`relative aspect-[4/5] max-sm:aspect-[10/11] land:aspect-square ${soldOut && !cover.bg ? "opacity-60 grayscale" : ""}`}
    >
      <div
        data-tilt-target
        className={`absolute will-change-transform ${cover.transparent || cover.bg ? "inset-0" : "inset-[7%] overflow-hidden rounded-(--r) shadow-[0_6px_0_rgb(0_0_0/0.12)]"}`}
      >
        <ProductPhoto
          image={cover}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          sizes="(min-width:1024px) 20vw, (min-width:640px) 25vw, 50vw"
          // phones: extra room on top, so the heart never sits on the product
          cutout="object-contain p-[12%] max-sm:pt-[3.4rem] max-sm:pb-[2%] land:pt-[3.4rem] land:pb-[2%]"
        />
      </div>
    </div>
  );
  if (!live)
    return (
      <li ref={ref} className="relative">
        <Link {...link} prefetch={false}>
          {photo}
          <CardMeta name={p.name} price={p.price} still />
        </Link>
      </li>
    );
  return (
    <li ref={ref} className="relative">
      <Tilt>
        <ProductLink {...link} imageSrc={p.images[0].src}>
          <ViewTransition name={`product-${p.id}`} share="morph" default="none">
            {photo}
          </ViewTransition>
          <CardMeta name={p.name} price={p.price} />
        </ProductLink>
      </Tilt>
      {soldOut && (
        <span className="pointer-events-none absolute top-3 left-3 z-10 -rotate-6 bg-ink px-2.5 py-1.5 text-white font-mono text-xs">
          <ScrambleText text="tükendi" trigger="inView" />
        </span>
      )}
      <FavoriteButton id={p.id} name={p.name} className="absolute top-2 right-2 z-10" />
    </li>
  );
}
