/**
 * The panel has no login: it exists only in `next dev`, on the owner's own computer. These routes
 * write files, so they also refuse other machines on the network and other websites in the browser
 * (a custom header can not be sent cross-site without a CORS approval we never give).
 */
export function refuse(req: Request): Response | null {
  const host = (req.headers.get("host") ?? "").replace(/:\d+$/, "");
  const local = /^(localhost|127\.0\.0\.1|\[::1\]|[\w-]+\.localhost)$/.test(host);
  const ok =
    process.env.NODE_ENV === "development" && local && req.headers.get("x-cybers-admin") === "1";
  return ok
    ? null
    : Response.json({ error: "Panel sadece kendi bilgisayarında çalışır." }, { status: 403 });
}
