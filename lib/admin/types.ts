import type { Category, EventItem, Product, SiteData } from "@/lib/api/types";

export type AdminData = {
  /** Published and hidden together; `published` decides which file each one is saved to. */
  products: Product[];
  categories: Category[];
  events: EventItem[];
  site: SiteData;
};
export type PublishState = { state: "idle" | "running" | "done" | "error"; step: string };
