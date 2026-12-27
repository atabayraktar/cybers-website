import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    // everyone is welcome, AI search bots included (GPTBot, ClaudeBot, PerplexityBot...); see also /llms.txt
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/odeme", "/sepet"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
