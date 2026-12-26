import rows from "@/content/products.json";
import { site } from "@/lib/content";
import type { Product } from "../types";

/**
 * Published catalogue, newest first. Hidden products are in content/products-archive.json, which only
 * the admin panel reads. The care text is shared by every product, so it is added here.
 */
export const products: Product[] = (rows as Product[]).map((p) => ({
  ...p,
  description: [p.description, site.texts.care].filter(Boolean).join("\n\n"),
}));
