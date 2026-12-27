import { readAccount, userOf } from "@/lib/server/account";
import { cloudflare } from "@/lib/server/env";
import { json, readSession } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** The signed-in member with their addresses, or 401. */
export async function GET() {
  const { env } = await cloudflare();
  const user = await userOf(env, await readSession());
  return user ? json(await readAccount(env, user)) : json({ error: "Giriş yapılmamış." }, 401);
}
