import type { Metadata } from "next";
import { Suspense } from "react";
import { Burst } from "@/components/stickers/Burst";
import { CrumpledCup } from "@/components/stickers/CrumpledCup";
import { Star } from "@/components/stickers/Star";
import { Scatter } from "@/components/stickers/Scatter";
import { ShopView } from "@/components/shop/ShopView";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { api } from "@/lib/api";

export const metadata: Metadata = {
  title: "shop",
  description: "Elde şekillendirilmiş, tek parça seramik bardaklar, kaseler ve slug'lar.",
  alternates: { canonical: "/shop" },
  openGraph: { images: ["/opengraph-image"], url: "/shop" },
};

export default async function Page() {
  const [products, categories] = await Promise.all([api.getProducts(), api.getCategories()]);
  return (
    <div className="lane-pad relative overflow-x-clip py-16 pt-24 max-lg:pt-6 land:pb-10">
      <Scatter
        spots={[
          { s: Star, at: "right-[6%] top-20", size: 96, angle: 5 },
          { s: CrumpledCup, at: "right-[20%] top-28", size: 72, angle: 11, desktop: true },
          { s: Burst, at: "right-[30%] top-20", size: 56, angle: 2, desktop: true },
        ]}
      />
      <h1 className="relative mb-8 font-display land:mb-4 text-[clamp(2.5rem,7vw,6rem)] leading-none">
        <ScrambleText text="shop" />
      </h1>
      <Suspense fallback={null}>
        <ShopView products={products} categories={categories} />
      </Suspense>
    </div>
  );
}
