import { revalidatePath } from "next/cache";
import instagram from "@/lib/admin/instagram.json";
import type { Changes } from "@/lib/admin/types";
import { readAll, saveChanges } from "@/lib/server/admin";
import { json } from "@/lib/server/http";
import { panel } from "@/lib/server/panel";

export const dynamic = "force-dynamic";

export const GET = panel(async (_, { env }) => json({ data: await readAll(env), instagram }));

/** Body: only what changed. Every page is made anew at its next visit. */
export const POST = panel(async (req, { env }) => {
  const data = await saveChanges(env, (await req.json()) as Changes);
  revalidatePath("/", "layout");
  return json({ data });
});
