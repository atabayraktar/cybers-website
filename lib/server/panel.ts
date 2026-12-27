import { Problem } from "./account";
import { adminOf } from "./admin";
import { cloudflare } from "./env";
import { json, readPanelSession, sameSite } from "./http";

type Services = Awaited<ReturnType<typeof cloudflare>>;

/**
 * Every panel route goes through here: the session has to belong to an address on the owners' list, and
 * anything but a GET has to come from the panel's own pages.
 */
export const panel =
  (run: (req: Request, s: Services) => Promise<Response>) =>
  async (req: Request): Promise<Response> => {
    if (req.method !== "GET" && !sameSite(req))
      return json({ error: "Bu istek panelden gelmedi." }, 403);
    try {
      const s = await cloudflare();
      if (!(await adminOf(s.env, await readPanelSession())))
        return json({ error: "Giriş gerekiyor." }, 401);
      return await run(req, s);
    } catch (e) {
      if (e instanceof Problem) return json({ error: e.message }, e.status);
      console.error("panel failed", e);
      return json({ error: "Bir şey ters gitti. Biraz sonra tekrar dene." }, 500);
    }
  };
