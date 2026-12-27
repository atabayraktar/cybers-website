import * as account from "@/lib/server/account";
import { cloudflare } from "@/lib/server/env";
import { json, readSession, sameSite, writeSession } from "@/lib/server/http";

type Body = Record<string, unknown>;

/** Every account action is a POST with a JSON body; the answer is the fresh account or { error }. */
export async function POST(req: Request, { params }: { params: Promise<{ islem: string }> }) {
  const { islem } = await params;
  if (!sameSite(req)) return json({ error: "Bu istek siteden gelmedi." }, 403);
  const { env, ctx } = await cloudflare();
  try {
    const body = (await req.json().catch(() => null)) as Body | null;
    if (!body || typeof body !== "object") throw new account.Problem("Bilgiler okunamadı.");

    const open = async (token: string) => {
      await writeSession(token);
      return json(await account.readAccount(env, (await account.userOf(env, token))!));
    };
    if (["kayit", "dogrula", "giris", "sifre-kodu", "sifre-yenile"].includes(islem)) {
      const key = req.headers.get("cf-connecting-ip") ?? "local";
      if (!(await env.AUTH_LIMIT.limit({ key })).success)
        throw new account.Problem("Çok hızlı denedin. Bir dakika sonra tekrar dene.", 429);
    }
    switch (islem) {
      case "kayit":
        return json(await account.signup(env, body));
      case "dogrula":
        return await open(await account.verifySignup(env, body));
      case "giris":
        return await open(await account.login(env, body));
      case "sifre-kodu":
        return json(await account.forgot(env, body, (p) => ctx.waitUntil(p)));
      case "sifre-yenile":
        return await open(await account.reset(env, body));
    }

    const token = await readSession();
    if (islem === "cikis") {
      if (token) await account.closeSession(env, token);
      await writeSession(null);
      return json({});
    }
    const user = await account.userOf(env, token);
    if (!user) throw new account.Problem("Oturumun kapanmış. Tekrar giriş yap.", 401);
    switch (islem) {
      case "bilgiler":
        await account.updateProfile(env, user, body);
        break;
      case "sifre":
        return await open(await account.changePassword(env, user, body));
      case "adres":
        await account.saveAddress(env, user, body);
        break;
      case "adres-varsayilan":
        await account.defaultAddress(env, user, body);
        break;
      case "adres-sil":
        await account.removeAddress(env, user, body);
        break;
      case "hesap-sil":
        await account.removeAccount(env, user, body);
        await writeSession(null);
        return json({});
      default:
        return json({ error: "Bulunamadı." }, 404);
    }
    return json(await account.readAccount(env, (await account.userOf(env, token))!));
  } catch (e) {
    if (e instanceof account.Problem) return json({ error: e.message }, e.status);
    console.error("account action failed", islem, e);
    return json({ error: "Bir şey ters gitti. Biraz sonra tekrar dene." }, 500);
  }
}
