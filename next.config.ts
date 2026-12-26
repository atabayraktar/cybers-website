import type { NextConfig } from "next";

/** `npm run build:static` (.env.static): plain HTML in out/ for Firebase Hosting, no server. */
const isStatic = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // the badge covers buttons in the admin panel; errors still show
  devIndicators: false,
  // hidden older products still point at their Shopier photos
  images: { remotePatterns: [{ protocol: "https", hostname: "cdn.shopier.app" }] },
  env: { NEXT_PUBLIC_STATIC_EXPORT: isStatic ? "1" : "" },
  // *.server.ts(x) files (iyzico API, proxy, catch-all) need a server; the static build ignores them
  pageExtensions: isStatic ? ["tsx", "ts"] : ["server.tsx", "server.ts", "tsx", "ts"],
  ...(isStatic && { output: "export", images: { unoptimized: true } }),
};

export default nextConfig;
