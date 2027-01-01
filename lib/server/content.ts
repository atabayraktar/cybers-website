import type { Category, EventItem, Product, SiteData } from "@/lib/api/types";
import * as snapshot from "@/lib/content";
import type { Env } from "./env";

type Db = Pick<Env, "DB">;
export type Shop = {
  /** Newest first, sold ones too. */
  products: Product[];
  categories: Category[];
  events: EventItem[];
  site: SiteData;
};
type ProductRow = { price: number; stock: number; data: string; listing?: string | null };

/** The columns win over the JSON: stock changes with every sale. */
export const toProduct = (r: ProductRow): Product => ({
  ...(JSON.parse(r.data) as Product),
  price: r.price,
  stock: r.stock,
  ...(r.listing && { shopierId: r.listing }),
});

export async function readParts(env: Db): Promise<Omit<Shop, "products">> {
  const { results } = await env.DB.prepare("SELECT key, value FROM content").all<{
    key: string;
    value: string;
  }>();
  const parts = Object.fromEntries(results.map((r) => [r.key, JSON.parse(r.value)]));
  const { categories, events, site } = snapshot;
  // settings added later than the saved row get their first value from the project
  return { categories, events, ...parts, site: { ...site, ...parts.site } };
}
export const readSite = async (env: Db) => (await readParts(env)).site;

export async function readProducts(env: Db) {
  const { results } = await env.DB.prepare(
    // a piece someone is paying for right now still counts: pages are kept, holds may be given back
    `SELECT p.price, p.stock + COALESCE(h.n, 0) stock, p.data, s.listing FROM products p
     LEFT JOIN shopier s ON s.product_id = p.id AND s.stock >= 0
     LEFT JOIN (SELECT i.product_id, COUNT(*) n FROM orders o JOIN order_items i ON i.order_id = o.id
       WHERE o.status = 'pending' GROUP BY i.product_id) h ON h.product_id = p.id
     ORDER BY p.created_at DESC, p.id`,
  ).all<ProductRow>();
  return results.map(toProduct);
}

export async function readShop(env: Db): Promise<Shop> {
  const [products, parts] = await Promise.all([readProducts(env), readParts(env)]);
  return { products, ...parts };
}
