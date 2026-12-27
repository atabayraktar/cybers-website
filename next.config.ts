import type { NextConfig } from "next";
import widths from "./lib/imageWidths.json";

/** `npm run build:static` (.env.static): plain HTML in out/ for Firebase Hosting, no server. */
const isStatic = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // the badge covers buttons in the admin panel; errors still show
  devIndicators: false,
  // hidden older products still point at their Shopier photos
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.shopier.app" }],
    imageSizes: widths.imageSizes,
    deviceSizes: widths.deviceSizes,
    // no server to resize on: scripts/build-images.mjs makes every width at build time
    ...(isStatic && { loader: "custom" as const, loaderFile: "./lib/imageLoader.ts" }),
  },
  env: { NEXT_PUBLIC_STATIC_EXPORT: isStatic ? "1" : "" },
  // *.server.ts(x) files (iyzico API, proxy, catch-all) need a server; the static build ignores them
  pageExtensions: isStatic ? ["tsx", "ts"] : ["server.tsx", "server.ts", "tsx", "ts"],
  ...(isStatic && { output: "export" }),
};

export default nextConfig;
