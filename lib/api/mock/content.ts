import { site } from "@/lib/content";
import type { SiteContent } from "../types";

export const content: SiteContent = {
  infoBar: site.infoBar.filter((i) => i.on && i.text.trim()).map((i) => i.text),
  heroImages: site.heroImages,
  showcaseProductIds: site.showcaseIds,
  aboutNotes: site.notes,
  postcards: site.postcards,
};
