import categoriesJson from "@/content/categories.json";
import eventsJson from "@/content/events.json";
import siteJson from "@/content/site.json";
import type { Category, EventItem, SiteData } from "@/lib/api/types";

/**
 * Snapshot of what the owner edits in the panel. The truth is in the database (lib/server/content.ts);
 * `npm run content:pull` copies it here before every build. Never import this from browser code.
 */
export const site = siteJson as SiteData;
export const categories = categoriesJson as Category[];
export const events = eventsJson as EventItem[];
