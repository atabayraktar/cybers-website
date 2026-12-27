import { cloudflare } from "@/lib/server/env";
import { json } from "@/lib/server/http";
import { settlePayment } from "@/lib/server/orderMails";
import { readOrder } from "@/lib/server/orders";

/** Test payment. A .local file: it is not in the build at all, only in `next dev`. */
export async function POST(req: Request) {
  const { env } = await cloudflare();
  const { id } = (await req.json()) as { id: string };
  const o = await readOrder(env, id);
  if (!o) return json({ error: "Sipariş bulunamadı." }, 404);
  return json({
    result: await settlePayment(env, id, { paymentId: `test-${id}`, amount: o.total }),
  });
}
