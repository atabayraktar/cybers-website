import { NextResponse, type NextRequest } from "next/server";

/** `admin.<host>` (and admin.localhost:3000) is served from /admin; direct /admin keeps working. */
export function proxy(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  const { pathname } = req.nextUrl;
  if (!host.startsWith("admin.") || pathname.startsWith("/admin")) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = `/admin${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = { matcher: ["/((?!_next/|api/|.*\\..*).*)"] };
