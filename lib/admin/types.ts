import type { Category, EventItem, Product, SiteData } from "@/lib/api/types";

export type AdminData = {
  products: Product[];
  categories: Category[];
  events: EventItem[];
  site: SiteData;
};
/** What "kaydet" sends. `wasStock`: the stock the panel showed before the owner's edits. */
export type Changes = Partial<Omit<AdminData, "products">> & {
  products?: { product: Product; wasStock: number }[];
  removed?: string[];
};
