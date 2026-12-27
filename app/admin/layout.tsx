import { Shell } from "@/components/admin/Shell";
import { adminOf } from "@/lib/server/admin";
import { cloudflare } from "@/lib/server/env";
import { readPanelSession } from "@/lib/server/http";

/** admin.cybers.studio. The pages are empty shells: everything in them comes from /api/admin, after sign-in. */
export const metadata = {
  title: { default: "panel", template: "%s | panel" },
  robots: { index: false, follow: false },
};

/** The server looks at the session first, so a visitor gets the sign-in form at once, never the panel behind it. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const token = await readPanelSession();
  const signedIn = !!token && !!(await adminOf((await cloudflare()).env, token));
  return <Shell signedIn={signedIn}>{children}</Shell>;
}
