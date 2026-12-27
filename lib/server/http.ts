import { cookies } from "next/headers";
import { SESSION_DAYS } from "./account";

const DEV = process.env.NODE_ENV === "development";
/** `__Host-`: browsers accept it only over https, for this exact host. */
const cookie = (name: string) => {
  const key = DEV ? `cybers-${name}` : `__Host-${name}`;
  return {
    read: async () => (await cookies()).get(key)?.value,
    write: async (token: string | null) =>
      void (await cookies()).set(key, token ?? "", {
        httpOnly: true,
        secure: !DEV,
        sameSite: "lax",
        path: "/",
        maxAge: token ? SESSION_DAYS * 24 * 60 * 60 : 0,
      }),
  };
};
export const { read: readSession, write: writeSession } = cookie("oturum");
export const { read: readPanelSession, write: writePanelSession } = cookie("panel");

/** Browsers always send Origin with a POST: other websites can not act in a visitor's name. */
export function sameSite(req: Request) {
  const origin = req.headers.get("origin");
  try {
    return !!origin && new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
