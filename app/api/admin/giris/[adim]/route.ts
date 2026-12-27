import { Problem } from "@/lib/server/account";
import { askCode, enter, leave } from "@/lib/server/admin";
import { cloudflare } from "@/lib/server/env";
import { json, readPanelSession, sameSite, writePanelSession } from "@/lib/server/http";

/** Entering the panel: kod (mail me a code), dogrula (here it is), cikis. */
export async function POST(req: Request, { params }: { params: Promise<{ adim: string }> }) {
  const { adim } = await params;
  if (!sameSite(req)) return json({ error: "Bu istek panelden gelmedi." }, 403);
  const { env, ctx } = await cloudflare();
  try {
    if (adim === "cikis") {
      const token = await readPanelSession();
      if (token) await leave(env, token);
      await writePanelSession(null);
      return json({});
    }
    const key = `panel:${req.headers.get("cf-connecting-ip") ?? "local"}`;
    if (!(await env.AUTH_LIMIT.limit({ key })).success)
      throw new Problem("Çok hızlı denedin. Bir dakika sonra tekrar dene.", 429);
    const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
    if (adim === "kod") return json(await askCode(env, b, (p) => ctx.waitUntil(p)));
    if (adim !== "dogrula") return json({ error: "Bulunamadı." }, 404);
    await writePanelSession(await enter(env, b));
    return json({});
  } catch (e) {
    if (e instanceof Problem) return json({ error: e.message }, e.status);
    console.error("panel sign-in failed", e);
    return json({ error: "Bir şey ters gitti. Biraz sonra tekrar dene." }, 500);
  }
}
