"use client";
import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/store/auth";
import { useAuthUi } from "@/lib/store/authUi";
import { ProfilePanel } from "./ProfilePanel";

/**
 * Profile icon plus the panel anchored under it (a dropdown, only a little bigger). Below sm the
 * same panel becomes a full-height sheet that slides up. Stays mounted so it can animate out.
 */
export function ProfileMenu({ btnClass }: { btnClass: string }) {
  const user = useAuth((s) => s.user);
  const open = useAuthUi((s) => s.profile !== null);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) button.current?.focus({ preventScroll: true });
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    const close = () => useAuthUi.getState().closeProfile();
    const down = (e: PointerEvent) => !root.current?.contains(e.target as Node) && close();
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    const sheet = matchMedia("(max-width: 639px)").matches;
    if (sheet) document.documentElement.style.overflow = "hidden";
    root.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus({
      preventScroll: true,
    });
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
      if (sheet) document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-label={user ? "Hesabım" : "Giriş yap"}
        aria-expanded={user ? open : undefined}
        aria-controls={user ? "profile-panel" : undefined}
        className={btnClass}
        onClick={() => {
          const ui = useAuthUi.getState();
          if (!user) ui.openAuth();
          else if (open) ui.closeProfile();
          else ui.openProfile();
        }}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
        </svg>
      </button>
      <div
        id="profile-panel"
        role="dialog"
        aria-label="Hesabım"
        inert={!open}
        className={`@container absolute right-0 top-full z-10 mt-2 flex max-h-[min(30rem,calc(100dvh-7rem))] w-[min(24rem,calc(100vw-2rem))] origin-top-right flex-col overflow-y-auto overscroll-contain rounded-(--r) border-2 border-ink bg-page p-4 text-ink transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-(--infobar-h) max-sm:mt-0 max-sm:max-h-none max-sm:w-auto max-sm:origin-bottom max-sm:rounded-none max-sm:border-x-0 max-sm:border-b-0 max-sm:p-5 ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0 max-sm:translate-y-full"}`}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl">hesabım</h2>
          <button
            type="button"
            aria-label="Kapat"
            onClick={() => useAuthUi.getState().closeProfile()}
            className="grid size-11 place-items-center rounded-(--r) bg-ink font-mono text-lg leading-none text-page transition-colors hover:bg-c5 hover:text-c5-on sm:hidden"
          >
            ×
          </button>
        </div>
        <ProfilePanel />
      </div>
    </div>
  );
}
