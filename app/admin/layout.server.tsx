import { Shell } from "@/components/admin/Shell";

/**
 * `.server.tsx`: the static build that goes online skips these files, so the panel exists only on
 * the owner's computer (`npm run dev`, localhost:3000/admin) and never on the public site.
 */
export const metadata = {
  title: { default: "panel", template: "%s | panel" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
