import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/ShopView";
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
    <div className="lane-pad relative overflow-x-clip py-16 pt-20 max-lg:pt-6 land:pb-10">
      <h1 className="sr-only">shop</h1>
      <Suspense fallback={null}>
        <ShopView products={products} categories={categories} />
      </Suspense>
    </div>
  );
}
