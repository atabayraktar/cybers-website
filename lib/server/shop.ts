import { cache } from "react";
import type { Product } from "@/lib/api/types";
import rows from "@/content/products.json";
import * as snapshot from "@/lib/content";
import { SHARE_IMAGE } from "@/lib/seo";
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
 * Link preview picture. scripts/build-images.mjs makes one for every product that exists at build
 * time; photos uploaded in the panel bring their own (photos.ts).
 */
export const productPicture = (p: Product) => {
  const photo = p.images[0]?.src ?? "";
  if ((rows as Product[]).some((r) => r.slug === p.slug && r.images[0]?.src.startsWith("/")))
    if (!photo.startsWith("/foto/")) return `/og/urun-${p.slug}.jpg`;
  return photo.startsWith("/foto/") ? photo.replace(".webp", "-paylas.jpg") : SHARE_IMAGE;
};
export const sorted = (shop: Shop) => [...shop.categories].sort((a, b) => a.order - b.order);
