import { json } from "@/lib/server/http";
import { mailShipped } from "@/lib/server/orderMails";
import { allOrders, updateOrder } from "@/lib/server/orders";
import { panel } from "@/lib/server/panel";

export const dynamic = "force-dynamic";

export const GET = panel(async (_, { env }) => json({ orders: await allOrders(env) }));

/** Status and tracking number of one order; the buyer gets a mail when it ships. */
export const POST = panel(async (req, { env, ctx }) => {
  const shipped = await updateOrder(env, (await req.json()) as Record<string, unknown>);
  if (shipped) ctx.waitUntil(mailShipped(env, shipped));
  return json({ orders: await allOrders(env) });
});
