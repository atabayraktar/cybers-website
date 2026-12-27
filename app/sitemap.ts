import type { MetadataRoute } from "next";
import { categoryPath } from "@/lib/seo";
import { getShop, sorted } from "@/lib/server/shop";
import { LEGAL, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const shop = await getShop();
  const { products } = shop;
  const categories = sorted(shop);
  const newest = (list: { createdAt: string }[]) =>
    list.map((p) => p.createdAt).sort((a, b) => b.localeCompare(a))[0];
  const at = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;
  return [
    { url: `${SITE_URL}/`, lastModified: newest(products) },
    { url: at("/shop"), lastModified: newest(products) },
    ...categories.map((c) => ({
      url: at(categoryPath(c)),
      lastModified: newest(products.filter((p) => p.categoryId === c.id)),
    })),
    ...products.map((p) => ({
      url: at(`/shop/${p.slug}`),
      lastModified: p.createdAt,
      images: p.images.map((i) => new URL(i.src, SITE_URL).href),
    })),
    ...LEGAL.map((l) => ({ url: at(l.href) })),
  ];
}
