import { cloudflare } from "@/lib/server/env";

export const dynamic = "force-dynamic";

/** Photos added in the panel. A name is never used twice, so browsers may keep them for good. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const { env } = await cloudflare();
  const data = /^[a-z0-9-]+\.(webp|jpg)$/.test(file)
    ? await env.PHOTOS.get(file, { type: "arrayBuffer", cacheTtl: 86_400 })
    : null;
  if (!data) return new Response("Bulunamadı", { status: 404 });
  return new Response(data, {
    headers: {
      "Content-Type": file.endsWith(".jpg") ? "image/jpeg" : "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
