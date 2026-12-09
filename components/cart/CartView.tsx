"use client";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { Button } from "@/components/ui/Button";
import { productSlot } from "@/lib/theme/slots";
import { formatTL, shippingFee, subtotal, total } from "@/lib/cart/calc";
import { useCart } from "@/lib/store/cart";
import { useCartProducts, useHydrated } from "@/lib/store/catalog";
import { EmptyCart } from "./EmptyCart";
import { ShippingProgress } from "./ShippingProgress";

export function CartView() {
  const ready = useHydrated();
  const items = useCartProducts();
  const remove = useCart((s) => s.remove);
  const idsCount = useCart((s) => s.ids.length);
  if (!ready || (idsCount > 0 && items.length === 0))
    return <p className="font-mono text-sm">yükleniyor…</p>;
  if (items.length === 0) return <EmptyCart />;
  const sub = subtotal(items.map((p) => p.price));
  const fee = shippingFee(sub);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem]">
      <ul className="flex flex-col gap-3">
        {items.map((p) => (
          <li
            key={p.id}
            className="flex items-center gap-4 rounded-(--r) border-2 border-ink p-3 font-mono text-sm"
          >
            <ViewTransition name={`product-${p.id}`} share="morph" default="none">
              <Link
                href={`/shop/${p.slug}`}
                style={{ background: `var(--c-${productSlot(p.id)})` }}
                className="relative size-20 shrink-0 rounded-(--r)"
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
            <span className="min-w-0 flex-1">{p.name}</span>
            <span>{formatTL(p.price)}</span>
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
      <aside className="flex h-fit flex-col gap-4 rounded-(--r) bg-c4 p-5 font-mono text-sm text-c4-on lg:sticky lg:top-28">
        <ShippingProgress subtotal={sub} />
        <p className="flex justify-between">
          <span>ürünler</span>
          <span>{formatTL(sub)}</span>
        </p>
        <p className="flex justify-between">
          <span>kargo</span>
          <span>{fee === 0 && sub >= 1500 ? "bedava" : "checkout'ta hesaplanır"}</span>
        </p>
        <p className="flex justify-between border-t-2 border-ink pt-3 text-base font-bold">
          <span>toplam</span>
          <span>{formatTL(total(sub))}</span>
        </p>
        <p className="text-xs">KDV dahil</p>
        <Button label="Ödemeye geç" href="/odeme" />
      </aside>
    </div>
  );
}
