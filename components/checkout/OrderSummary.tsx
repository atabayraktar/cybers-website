"use client";
import Image from "next/image";
import { ViewTransition } from "react";
import { productSlot } from "@/lib/theme/slots";
import { useShopInfo } from "@/components/layout/ShopInfo";
import { cartTotal, formatTL } from "@/lib/cart/calc";
import type { Product } from "@/lib/api/types";

/** TODO polish: images slide in as steps complete. */
export function OrderSummary({ products }: { products: Product[] }) {
  const shop = useShopInfo();
  const { sub, discount, fee, total } = cartTotal(
    products.map((p) => p.price),
    shop,
  );
  return (
    <aside
      aria-label="Sipariş özeti"
      className="rounded-(--r) border-2 border-ink bg-page h-fit p-5 min-[700px]:sticky min-[700px]:top-24 land:p-4"
    >
      <h2 className="mb-4 font-display text-2xl">özet</h2>
      <ul className="flex flex-col gap-3">
        {products.map((p) => (
          <li key={p.id} className="flex items-center gap-3 font-mono text-sm">
            <ViewTransition name={`product-${p.id}`} share="morph" default="none">
              <Image
                src={p.images[0]?.src ?? "/placeholders/product.svg"}
                alt={p.images[0]?.alt ?? p.name}
                width={56}
                height={70}
                style={{ background: `var(--c-${productSlot(p.id)})` }}
                className={`aspect-4/5 w-14 rounded-(--r) ${p.images[0]?.transparent === false ? "object-cover" : "object-contain"}`}
              />
            </ViewTransition>
            <span className="flex-1 font-name font-bold">{p.name}</span>
            <span className="whitespace-nowrap text-base font-bold">{formatTL(p.price)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-5 grid grid-cols-[1fr_auto] items-baseline gap-y-2 border-t-2 border-ink pt-4 font-mono text-sm">
        <dt>ara toplam</dt>
        <dd className="text-right text-base font-bold">{formatTL(sub)}</dd>
        {discount > 0 && (
          <>
            <dt>indirim (%{shop.discount.percent})</dt>
            <dd className="text-right text-base font-bold">−{formatTL(discount)}</dd>
          </>
        )}
        <dt>kargo</dt>
        <dd className="text-right text-base font-bold">{fee === 0 ? "ücretsiz" : formatTL(fee)}</dd>
        <dt className="text-base font-bold">toplam</dt>
        <dd className="text-right text-3xl font-bold">{formatTL(total)}</dd>
      </dl>
    </aside>
  );
}
