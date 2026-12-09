"use client";
import { useEffect } from "react";
import { LegalModal } from "@/components/legal/LegalModal";
import { useAuthUi } from "@/lib/store/authUi";
import { useAuth } from "@/lib/store/auth";
import { useHydrated } from "@/lib/store/catalog";
import { AuthModal } from "./AuthModal";

/** Mounted once in the site layout. `?sifre-sifirla=<token>` lands on the new-password step. */
export function AccountModals() {
  const hydrated = useHydrated();
  const user = useAuth((s) => s.user);
  useEffect(() => {
    if (new URLSearchParams(location.search).has("sifre-sifirla"))
      useAuthUi.getState().openAuth("reset");
  }, []);
  useEffect(
    () =>
      useAuth.subscribe((s, p) => {
        if (!s.user || p.user) return;
        const run = useAuthUi.getState().after;
        useAuthUi.setState({ after: null });
        run?.();
      }),
    [],
  );
  useEffect(() => {
    if (hydrated && !user) useAuthUi.getState().closeProfile();
  }, [hydrated, user]);
  return (
    <>
      <AuthModal />
      <LegalModal />
    </>
  );
}
