import { cache } from "react";
import type { Product } from "@/lib/api/types";
import rows from "@/content/products.json";
import * as snapshot from "@/lib/content";
import { readShop, type Shop } from "./content";
import { cloudflare } from "./env";

/**
 * Everything the pages show, read once per page. Online it comes from the database; `next build` has
 * none, so it uses /content, which `npm run deploy` fills from the live database first.
 */
export const getShop = cache(async (): Promise<Shop> => {
  if (process.env.NEXT_PHASE === "phase-production-build") {
    const { categories, events, site } = snapshot;
    return { products: rows as Product[], categories, events, site };
  }
  return readShop((await cloudflare()).env);
});

/**
 * Link preview picture. scripts/share-images.mjs draws one for everything that exists at build time;
 * until the next deploy a newer product shows its own photo and a newer category the shop's picture.
 */
export const productPicture = (p: Product) => {
  const photo = p.images[0]?.src ?? "";
  if ((rows as Product[]).some((r) => r.slug === p.slug && r.images[0]?.src.startsWith("/")))
    if (!photo.startsWith("/foto/")) return `/og/${p.slug}.jpg`;
  return photo.startsWith("/foto/") ? photo.replace(".webp", "-paylas.jpg") : "/og/site-shop.jpg";
};
export const categoryPicture = (slug: string) =>
  `/og/${snapshot.categories.some((c) => c.slug === slug) ? `kategori-${slug}` : "site-shop"}.jpg`;

export const sorted = (shop: Shop) => [...shop.categories].sort((a, b) => a.order - b.order);
