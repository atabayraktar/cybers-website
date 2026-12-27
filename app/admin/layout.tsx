import { Shell } from "@/components/admin/Shell";

/** admin.cybers.studio. The pages are empty shells: everything in them comes from /api/admin, after sign-in. */
export const metadata = {
  title: { default: "panel", template: "%s | panel" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
