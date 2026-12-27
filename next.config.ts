import type { NextConfig } from "next";
import widths from "./lib/imageWidths.json";

const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // the badge covers buttons in the admin panel; errors still show
  devIndicators: false,
  // hidden older products still point at their Shopier photos
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.shopier.app" }],
    imageSizes: widths.imageSizes,
    deviceSizes: widths.deviceSizes,
    // online nothing resizes on request: scripts/build-images.mjs makes every width at build time
    ...(!isDev && { loader: "custom" as const, loaderFile: "./lib/imageLoader.ts" }),
  },
  // *.local.ts(x) files (admin panel, proxy) have no login yet: they exist in `next dev` only.
  pageExtensions: isDev ? ["local.tsx", "local.ts", "tsx", "ts"] : ["tsx", "ts"],
  async redirects() {
    return [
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

export default nextConfig;
