import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";
import widths from "./lib/imageWidths.json";

const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // the badge covers buttons in the admin panel; errors still show
  devIndicators: false,
  // no AGENTS.md written by `next dev`
  agentRules: false,
  // hidden older products still point at their Shopier photos
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.shopier.app" }],
    imageSizes: widths.imageSizes,
    deviceSizes: widths.deviceSizes,
    // online nothing resizes on request: scripts/build-images.mjs makes every width at build time
    ...(!isDev && { loader: "custom" as const, loaderFile: "./lib/imageLoader.ts" }),
  },
  // *.local.ts(x) files (the test payment) exist in `next dev` only.
  pageExtensions: isDev ? ["local.tsx", "local.ts", "tsx", "ts"] : ["tsx", "ts"],
  async redirects() {
    return [
      // the panel lives at admin.cybers.studio/admin/..., and only there
      {
        source: "/:path((?!admin|api|foto|_next|_i|.*\\.).*)",
        has: [{ type: "host", value: "admin.cybers.studio" }],
        destination: "/admin",
        permanent: false,
      },
      {
        source: "/admin/:path*",
        has: [{ type: "host", value: "cybers.studio" }],
        destination: "https://admin.cybers.studio/admin/:path*",
        permanent: false,
      },
      {
        source: "/:path*",
        has: [
          { type: "host", value: "admin.cybers.studio" },
          { type: "header", key: "x-forwarded-proto", value: "http" },
        ],
        destination: "https://admin.cybers.studio/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [
          { type: "host", value: "cybers.studio" },
          { type: "header", key: "x-forwarded-proto", value: "http" },
        ],
        destination: "https://cybers.studio/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.cybers.studio" }],
        destination: "https://cybers.studio/:path*",
        permanent: true,
      },
    ];
  },
};

// a local copy of the database (.wrangler/) for `next dev`; mails are only written to a file there
if (isDev) void initOpenNextCloudflareForDev();

export default nextConfig;
