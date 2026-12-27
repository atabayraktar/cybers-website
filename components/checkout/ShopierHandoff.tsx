"use client";
import Image from "next/image";
import { EmptyCart } from "@/components/cart/EmptyCart";
import { useShopInfo } from "@/components/layout/ShopInfo";
import { Button } from "@/components/ui/Button";
import { formatTL } from "@/lib/cart/calc";
import { shopierUrl } from "@/lib/shopier";
import { useCartProducts, useHydrated } from "@/lib/store/catalog";

/** Until iyzico is connected nothing can be paid here, so every piece links to its Shopier page. */
export function ShopierHandoff() {
  const { shopier } = useShopInfo();
  const hydrated = useHydrated();
  const products = useCartProducts();
  if (!hydrated) return <div className="lane-pad py-16 font-mono text-sm">yükleniyor…</div>;
  if (products.length === 0)
    return (
      <div className="lane-pad py-16">
        <EmptyCart />
      </div>
    );
  return (
    <div className="lane-pad mx-auto flex max-w-3xl flex-col gap-6 py-12 land:py-6">
      <div className="bg-c3 p-5 text-c3-on">
        <h2 className="font-display text-xl leading-tight sm:text-2xl">
          Buradan ödeme çok yakında.
        </h2>
        <p className="mt-2 font-mono text-sm">
          Şimdilik siparişleri Shopier mağazamızdan alıyoruz. Parçanın yanındaki düğme seni oradaki
          sayfasına götürür.
        </p>
      </div>
      <ul className="flex flex-col gap-3">
        {products.map((p, i) => (
          <li
            key={p.id}
            className="flex flex-wrap items-center gap-4 border-2 border-ink bg-white p-3 text-ink"
          >
            {p.images[0] && (
              <Image
                src={p.images[0].src}
                alt={p.images[0].alt}
                width={80}
                height={80}
                className="size-20 object-contain"
              />
            )}
            <div className="min-w-0 flex-1 basis-40 font-mono text-sm">
              <p className="font-name font-bold break-words">{p.name}</p>
              <p className="mt-1 font-bold">{formatTL(p.price)}</p>
            </div>
            <Button
              label="Shopier'de al"
              href={shopierUrl(p.id, shopier)}
              pastel={i + 2}
              className="max-sm:w-full"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
