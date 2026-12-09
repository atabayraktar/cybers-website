"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAdmin, useAdminHydrated } from "@/lib/store/admin";
import { btn } from "./ui";

const LINKS = [
  ["/admin", "Özet"],
  ["/admin/urunler", "Ürünler"],
  ["/admin/siparisler", "Siparişler"],
  ["/admin/kategoriler", "Kategoriler"],
  ["/admin/icerik", "İçerik"],
] as const;

export function PanelShell({ children }: { children: React.ReactNode }) {
  const hydrated = useAdminHydrated();
  const session = useAdmin((s) => s.session);
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    if (hydrated && !session) router.replace("/admin/login");
  }, [hydrated, session, router]);
  if (!hydrated || !session) return <p className="p-6 text-sm">Yükleniyor…</p>;
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <nav
        aria-label="Admin"
        className="flex flex-wrap gap-2 border-b border-neutral-300 p-3 md:w-48 md:flex-col md:border-b-0 md:border-r"
      >
        <strong className="mr-2 md:mb-2">cyber&apos;s admin</strong>
        {LINKS.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={path === href ? "page" : undefined}
            className={`px-2 py-1 text-sm ${path === href ? "bg-black text-white" : "hover:bg-neutral-200"}`}
          >
            {label}
          </Link>
        ))}
        <button
          type="button"
          className={`${btn} md:mt-4`}
          onClick={() => useAdmin.getState().logout()}
        >
          Çıkış
        </button>
      </nav>
      <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
    </div>
  );
}
