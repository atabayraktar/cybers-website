import type { D1Database, RateLimit, SendEmail } from "@cloudflare/workers-types";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** Bindings from wrangler.jsonc. */
export type Env = { DB: D1Database; EMAIL: SendEmail; AUTH_LIMIT: RateLimit };

export const cloudflare = async () => {
  const { env, ctx } = await getCloudflareContext({ async: true });
  return { env: env as unknown as Env, ctx };
};
