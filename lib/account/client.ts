import type { Account } from "./types";

export type Answer<T> = { data: T; error?: undefined } | { data?: undefined; error: string };
const OFFLINE = "Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.";

/** One account action on the server (app/api/hesap/[islem]). Never throws. */
export async function post<T = Account>(action: string, body: object = {}): Promise<Answer<T>> {
  try {
    const r = await fetch(`/api/hesap/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await r.json()) as T & { error?: string };
    return r.ok ? { data } : { error: data.error ?? OFFLINE };
  } catch {
    return { error: OFFLINE };
  }
}
