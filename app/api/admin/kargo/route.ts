import { Problem } from "@/lib/server/account";
import {
  cancelCargo,
  cargoBalance,
  cargoLabel,
  cargoQuotes,
  createCargo,
  createReturn,
} from "@/lib/server/cargo";
import { json } from "@/lib/server/http";
import { allOrders } from "@/lib/server/orders";
import { panel } from "@/lib/server/panel";

export const dynamic = "force-dynamic";

/** With an order's id: its label, ready to print. Without: the balance. */
export const GET = panel(async (req, { env }) => {
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return json({ balance: await cargoBalance(env) });
  const { name, body } = await cargoLabel(env, id);
  return new Response(body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
});

export const POST = panel(async (req, { env }) => {
  const b = (await req.json()) as Record<string, unknown>;
  if (b.do === "quotes") return json({ quotes: await cargoQuotes(env, b) });
  if (b.do === "create") await createCargo(env, b);
  else if (b.do === "cancel") await cancelCargo(env, b);
  else if (b.do === "return") await createReturn(env, b);
  else throw new Problem("İstek okunamadı.");
  return json({ orders: await allOrders(env) });
});
