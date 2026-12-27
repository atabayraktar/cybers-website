import { cookies } from "next/headers";
import { SESSION_DAYS } from "./account";

const DEV = process.env.NODE_ENV === "development";
/** `__Host-`: browsers accept it only over https, for this exact host. */
const COOKIE = DEV ? "cybers-oturum" : "__Host-oturum";

export const readSession = async () => (await cookies()).get(COOKIE)?.value;
export const writeSession = async (token: string | null) =>
  void (await cookies()).set(COOKIE, token ?? "", {
    httpOnly: true,
    secure: !DEV,
    sameSite: "lax",
    path: "/",
    maxAge: token ? SESSION_DAYS * 24 * 60 * 60 : 0,
  });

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
