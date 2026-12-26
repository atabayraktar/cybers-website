import categoriesJson from "@/content/categories.json";
import eventsJson from "@/content/events.json";
import siteJson from "@/content/site.json";
import type { Category, EventItem, SiteData } from "@/lib/api/types";

/**
 * Everything the shop owner can change lives as JSON in /content and is edited from /admin.
 * Products are loaded separately (lib/api/mock/products.ts) so small modules stay small.
 */
export const site = siteJson as SiteData;
export const categories = categoriesJson as Category[];
export const events = eventsJson as EventItem[];
