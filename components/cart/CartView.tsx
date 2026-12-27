"use client";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { Button } from "@/components/ui/Button";
import { productSlot } from "@/lib/theme/slots";
import { useShopInfo } from "@/components/layout/ShopInfo";
import { cartTotal, formatTL } from "@/lib/cart/calc";
import { useCart } from "@/lib/store/cart";
import { useCartProducts, useHydrated } from "@/lib/store/catalog";
import { EmptyCart } from "./EmptyCart";
import { DiscountNote } from "./DiscountNote";
import { ShippingProgress } from "./ShippingProgress";

export function CartView() {
  const shop = useShopInfo();
  const ready = useHydrated();
  const items = useCartProducts();
  const remove = useCart((s) => s.remove);
  const idsCount = useCart((s) => s.ids.length);
  if (!ready || (idsCount > 0 && items.length === 0))
    return <p className="font-mono text-sm">yükleniyor…</p>;
  if (items.length === 0) return <EmptyCart />;
  const { sub, discount, fee } = cartTotal(
    items.map((p) => p.price),
    shop,
  );

  return (
    <div className="grid gap-8 min-[700px]:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)] land:gap-4 tall:grid-cols-1 lg:grid-cols-[1fr_24rem]">
      <ul className="flex flex-col gap-3">
        {items.map((p) => (
          <li
            key={p.id}
            className="flex items-center gap-4 rounded-(--r) border-2 border-ink p-3 max-sm:gap-3 land:gap-3 land:p-2 tall:gap-6 tall:p-5 tall:text-lg font-mono text-sm"
          >
            <ViewTransition name={`product-${p.id}`} share="morph" default="none">
              <Link
                href={`/shop/${p.slug}`}
                style={{ background: `var(--c-${productSlot(p.id)})` }}
                className="relative size-20 shrink-0 land:size-14 tall:size-36 rounded-(--r)"
              >
                <Image
                  src={p.images[0].src}
                  alt={p.images[0].alt}
                  fill
                  sizes="80px"
                  className={
                    p.images[0].transparent ? "object-contain p-1" : "rounded-(--r) object-cover"
                  }
                />
              </Link>
            </ViewTransition>
            <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <Link
                href={`/shop/${p.slug}`}
                className="py-1 font-name font-bold underline-offset-4 hover:underline focus-visible:underline"
              >
                {p.name}
              </Link>
              <span className="whitespace-nowrap text-lg font-bold tall:text-2xl">
                {formatTL(p.price)}
              </span>
            </span>
            <button
              type="button"
              aria-label={`${p.name} sepetten çıkar`}
              onClick={() => remove(p.id)}
              className="min-h-11 rounded-(--r) border-2 border-ink px-3 hover:bg-c1"
            >
              kaldır
            </button>
          </li>
        ))}
      </ul>
      <aside className="flex h-fit flex-col gap-4 rounded-(--r) bg-c4 p-5 font-mono text-sm text-c4-on min-[700px]:sticky min-[700px]:top-28 land:gap-2 land:p-3.5 tall:gap-6 tall:p-8 tall:text-lg">
        <ShippingProgress subtotal={sub} />
        <DiscountNote count={items.length} />
        <p className="flex items-baseline justify-between">
          <span>ürünler</span>
          <span className="text-lg font-bold tall:text-2xl">{formatTL(sub)}</span>
        </p>
        {discount > 0 && (
          <p className="flex items-baseline justify-between">
            <span>indirim (%{shop.discount.percent})</span>
            <span className="text-lg font-bold tall:text-2xl">−{formatTL(discount)}</span>
          </p>
        )}
        <p className="flex justify-between">
          <span>kargo</span>
          <span>{fee === 0 ? "bedava" : "ödeme adımında hesaplanır"}</span>
        </p>
        <p className="flex items-baseline justify-between border-t-2 border-ink pt-3 text-base font-bold">
          <span>toplam</span>
          <span className="text-3xl tall:text-4xl">{formatTL(sub - discount)}</span>
        </p>
        <p className="text-xs">KDV dahil</p>
        <Button label="Ödemeye geç" href="/odeme" />
      </aside>
    </div>
  );
}
