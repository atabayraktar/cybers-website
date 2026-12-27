import { cloudflare } from "@/lib/server/env";
import { json } from "@/lib/server/http";
import { readOrder } from "@/lib/server/orders";

export const dynamic = "force-dynamic";

/** For the thank-you page, guests included: what was bought, but no name, address or card. */
export async function GET(req: Request) {
  const { env } = await cloudflare();
  const o = await readOrder(env, new URL(req.url).searchParams.get("id") ?? "");
  if (!o) return json({ error: "Sipariş bulunamadı." }, 404);
  return json({
    number: o.number,
    status: o.status,
    items: o.items,
    discount: o.discount,
    total: o.total,
  });
}
