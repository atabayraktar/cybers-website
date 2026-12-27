import { userOf } from "@/lib/server/account";
import { cloudflare } from "@/lib/server/env";
import { json, readSession } from "@/lib/server/http";
import { ordersOf } from "@/lib/server/orders";

export const dynamic = "force-dynamic";

/** The signed-in member's own orders. */
export async function GET() {
  const { env } = await cloudflare();
  const user = await userOf(env, await readSession());
  return user
    ? json({ orders: await ordersOf(env, user.id) })
    : json({ error: "Oturumun kapanmış. Tekrar giriş yap." }, 401);
}
