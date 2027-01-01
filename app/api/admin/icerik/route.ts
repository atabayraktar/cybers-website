import { revalidatePath } from "next/cache";
import instagram from "@/lib/admin/instagram.json";
import type { Changes } from "@/lib/admin/types";
import { readAll, saveChanges } from "@/lib/server/admin";
import { json } from "@/lib/server/http";
import { panel } from "@/lib/server/panel";
import { syncShopier } from "@/lib/server/shopier";

export const dynamic = "force-dynamic";

export const GET = panel(async (_, { env }) => json({ data: await readAll(env), instagram }));

/** Body: only what changed. Every page is made anew at its next visit. */
export const POST = panel(async (req, { env, ctx }) => {
  const changes = (await req.json()) as Changes;
  const data = await saveChanges(env, changes);
  const ids = (changes.products ?? [])
    .filter((x) => x.product.stock !== x.wasStock)
    .map((x) => x.product.id);
  if (ids.length)
    ctx.waitUntil(syncShopier(env, ids).catch((e) => console.error("shopier after save", e)));
  revalidatePath("/", "layout");
  return json({ data });
});
