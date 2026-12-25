import type { MetadataRoute } from "next";
import { api } from "@/lib/api";
import { LEGAL, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await api.getProducts();
  const paths = [
    "/",
    "/shop",
    ...LEGAL.map((l) => l.href),
    ...products.map((p) => `/shop/${p.slug}`),
  ];
  return paths.map((path) => {
    const url = `${SITE_URL}${path}`;
    return { url, alternates: { languages: { tr: url, "x-default": url } } };
  });
}
