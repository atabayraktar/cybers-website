"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { isDirty, useAdmin } from "@/lib/store/admin";
import { pastel } from "./ui";

const LINKS = [
  ["/admin", "özet"],
  ["/admin/urunler", "ürünler"],
  ["/admin/kategoriler", "kategoriler"],
  ["/admin/anasayfa", "ana sayfa"],
  ["/admin/etkinlikler", "etkinlikler"],
  ["/admin/siparisler", "siparişler"],
  ["/admin/ayarlar", "ayarlar"],
] as const;

function Nav() {
  const path = usePathname();
  return (
    <nav
      aria-label="Panel"
      className="flex flex-wrap items-start gap-1 font-mono text-xs lg:flex-col"
    >
      {LINKS.map(([href, label], i) => {
        const on = path === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            style={{ "--h": pastel(i) } as React.CSSProperties}
            className={`px-2.5 py-2 transition-colors duration-150 hover:bg-(--h) hover:text-ink ${on ? "bg-(--h) text-ink" : "bg-ink text-white"}`}
          >
            <ScrambleText text={label} trigger="hover" />
          </Link>
        );
      })}
    </nav>
  );
}

function Publish() {
  const { state, step } = useAdmin((s) => s.publish);
  const running = state === "running";
  useEffect(() => {
    void useAdmin.getState().pollPublish();
  }, []);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => void useAdmin.getState().pollPublish(), 2000);
    return () => clearInterval(t);
  }, [running]);
  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        type="button"
        label={running ? "yayınlanıyor…" : "siteye yayınla"}
        pastel={3}
        disabled={running}
        onClick={() => void useAdmin.getState().startPublish()}
      />
      <p role="status" className="min-h-4 max-w-52 font-mono text-[11px] leading-snug">
        {state === "done" ? "yayında! sayfayı yenileyince görünür." : step}
      </p>
    </div>
  );
}

/** Slides up while something is unsaved or went wrong. */
function SaveBar() {
  const dirty = useAdmin(isDirty);
  const { busy, error } = useAdmin();
  const show = dirty || !!error;
  useEffect(() => {
    if (!dirty) return;
    const stay = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", stay);
    return () => removeEventListener("beforeunload", stay);
  }, [dirty]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (isDirty(useAdmin.getState())) void useAdmin.getState().save();
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  return (
    <div
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-50 flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink px-4 py-3 transition-[translate,background-color,visibility] duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] sm:px-8 ${error ? "bg-[#ff8a8a]" : "bg-[#fff06b]"} ${show ? "visible" : "invisible translate-y-full"}`}
    >
      <p role="status" className="font-mono text-sm font-bold">
        {error || "kaydedilmemiş değişiklik var"}
      </p>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="ghost"
          label="geri al"
          disabled={!dirty || busy}
          onClick={() => useAdmin.getState().reset()}
        />
        <Button
          type="button"
          label={busy ? "kaydediliyor…" : "kaydet"}
          disabled={!dirty || busy}
          onClick={() => void useAdmin.getState().save()}
        />
      </div>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const ready = useAdmin((s) => !!s.draft);
  const error = useAdmin((s) => s.error);
  useEffect(() => void useAdmin.getState().load(), []);
  return (
    <div className="min-h-dvh pb-28 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
      <aside className="flex flex-col gap-5 p-5 max-lg:border-b-2 max-lg:border-ink lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:py-8 lg:pl-8">
        <Link href="/admin" aria-label="Panel ana sayfası" className="w-36">
          <Logo aria-hidden className="h-auto w-full" />
        </Link>
        <Nav />
        <div className="flex flex-wrap items-start gap-x-6 gap-y-3 lg:mt-auto lg:flex-col">
          <Publish />
          <a
            href="/"
            target="_blank"
            className="font-mono text-xs underline underline-offset-4 max-lg:py-3.5"
          >
            siteye bak
          </a>
        </div>
      </aside>
      <main className="min-w-0 p-5 lg:py-8 lg:pr-8">
        {ready ? children : <p className="font-mono text-sm">{error || "yükleniyor…"}</p>}
      </main>
      <SaveBar />
    </div>
  );
}
