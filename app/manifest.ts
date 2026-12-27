import type { MetadataRoute } from "next";
import { BRAND, HOME_DESCRIPTION } from "@/lib/seo";
import { PAGE_BG } from "@/lib/theme/palette";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND,
    short_name: "cyber's",
    description: HOME_DESCRIPTION,
    lang: "tr",
    start_url: "/",
    display: "browser",
    background_color: PAGE_BG,
    theme_color: PAGE_BG,
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/apple-icon.png", type: "image/png", sizes: "180x180" },
    ],
  };
}
