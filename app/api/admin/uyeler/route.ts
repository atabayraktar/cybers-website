import { allMembers } from "@/lib/server/account";
import { json } from "@/lib/server/http";
import { panel } from "@/lib/server/panel";

export const dynamic = "force-dynamic";

export const GET = panel(async (_, { env }) => json({ members: await allMembers(env) }));
