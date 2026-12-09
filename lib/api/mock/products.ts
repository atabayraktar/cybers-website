import type { Product } from "../types";
import rows from "./products.data.json";

/**
 * Real catalogue imported from shopier.com/cybersatelier (120 listings, Dec 2026): names, prices,
 * stock, sizes and every product photo, cut out of its studio backdrop as a transparent PNG under
 * /public/products/<slug>/ so the site's own slot colours sit behind the product.
 * Shopier lists newest first; createdAt keeps that order.
 */
type Row = {
  shopierId: string;
  slug: string;
  name: string;
  categoryId: string;
  price: number;
  stock: number;
  sizeText: string;
  note: string;
  images: string[];
};

const CARE =
  "Tüm ürünler el yapımıdır ve her üründen sadece bir adet vardır. Kargolarınız 1-3 gün içinde kargoya teslim edilir. Ürünleri bulaşık makinesinde yıkamayınız.";

export const products: Product[] = (rows as Row[]).map((r, i) => {
  // "Ağız Çap: 7 cm" is a measurement that Shopier writes on its own line
  const size = [r.sizeText, /^ağız/i.test(r.note) ? r.note : ""].filter(Boolean).join(" · ");
  const note = /^ağız/i.test(r.note) ? "" : r.note;
  const plain = r.name.replace(/"/g, "");
  return {
    id: `s${r.shopierId}`,
    slug: r.slug,
    name: r.name,
    categoryId: r.categoryId,
    price: r.price,
    stock: r.stock,
    sizeText: size,
    description: [note, CARE].filter(Boolean).join("\n\n"),
    images: r.images.map((src, k) => ({
      src,
      alt: k === 0 ? `${plain}, el yapımı seramik` : `${plain}, ${k + 1}. görsel`,
      transparent: true,
    })),
    createdAt: new Date(Date.UTC(2026, 11, 9) - i * 36e5 * 18).toISOString(),
    published: true,
  };
});
