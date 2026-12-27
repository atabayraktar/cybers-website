import { refuse } from "@/lib/admin/guard";
import { Problem } from "@/lib/server/account";
import { cloudflare } from "@/lib/server/env";
import { json } from "@/lib/server/http";
import { mailShipped } from "@/lib/server/orderMails";
import { allOrders, updateOrder } from "@/lib/server/orders";

export async function GET(req: Request) {
  const { env } = await cloudflare();
  return refuse(req) ?? json({ orders: await allOrders(env) });
}

/** Status and tracking number of one order; the buyer gets a mail when it ships. */
export async function POST(req: Request) {
  const no = refuse(req);
  if (no) return no;
  const { env, ctx } = await cloudflare();
  try {
    const shipped = await updateOrder(env, (await req.json()) as Record<string, unknown>);
    if (shipped) ctx.waitUntil(mailShipped(env, shipped));
    return json({ orders: await allOrders(env) });
  } catch (e) {
    if (e instanceof Problem) return json({ error: e.message }, e.status);
    throw e;
  }
}
