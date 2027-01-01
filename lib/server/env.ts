import type {
  D1Database,
  Fetcher,
  ImagesBinding,
  KVNamespace,
  RateLimit,
  SendEmail,
} from "@cloudflare/workers-types";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** Bindings from wrangler.jsonc. */
export type Env = {
  DB: D1Database;
  EMAIL: SendEmail;
  AUTH_LIMIT: RateLimit;
  IMAGES: ImagesBinding;
  PHOTOS: KVNamespace;
  /** What the site was built with: /public and the like. */ ASSETS: Fetcher;
  /** Secret: who may enter the panel, separated by commas. */ ADMIN_EMAILS?: string;
  /** Secret: the shop's key at Basit Kargo. */ BASITKARGO_TOKEN?: string;
  /** Secret: the owners' key at Shopier. Without it nothing is compared. */ SHOPIER_TOKEN?: string;
};

export const cloudflare = async () => {
  const { env, ctx } = await getCloudflareContext({ async: true });
  return { env: env as unknown as Env, ctx };
};
