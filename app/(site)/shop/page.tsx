import type { Metadata } from "next";
import { ShopView } from "@/components/shop/ShopView";
import { ldJson, listLd, share } from "@/lib/seo";
import { getShop, sorted } from "@/lib/server/shop";

const TITLE = "El yapımı seramik ürünler";
const DESCRIPTION =
  "Elde şekillendirilmiş, tek parça seramik bardaklar, kupalar, kaseler, vazolar, slug'lar ve charm'lar. Çanakkale'de üretilir, Türkiye'nin her yerine gönderilir.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/shop" },
  openGraph: share("/shop", { title: TITLE, description: DESCRIPTION, image: "/og/site-shop.jpg" }),
};

export default async function Page() {
  const shop = await getShop();
  const { products } = shop;
  const categories = sorted(shop);
  return (
    <div className="lane-pad relative overflow-x-clip py-16 pt-20 max-lg:pt-6 land:pb-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ldJson(listLd(products, TITLE, "/shop"))}
      />
      <h1 className="sr-only">{TITLE}</h1>
      <ShopView products={products} categories={categories} />
    </div>
  );
}
