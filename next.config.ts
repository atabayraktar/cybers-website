import type { NextConfig } from "next";

/** `npm run build:static` (.env.static): plain HTML in out/ for Firebase Hosting, no server. */
const isStatic = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_STATIC_EXPORT: isStatic ? "1" : "" },
  // *.server.ts(x) files (iyzico API, proxy, catch-all) need a server; the static build ignores them
  pageExtensions: isStatic ? ["tsx", "ts"] : ["server.tsx", "server.ts", "tsx", "ts"],
  ...(isStatic && { output: "export", images: { unoptimized: true } }),
};

export default nextConfig;
