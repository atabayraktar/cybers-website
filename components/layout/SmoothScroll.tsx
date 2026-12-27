"use client";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { setLenis, stopSmoothScroll } from "@/lib/scroll";

export function SmoothScroll() {
  const reduced = useReducedMotion();
  const pathname = usePathname();
  useEffect(() => {
    // Phones and tablets scroll smoothly by themselves; Lenis' touch listeners would only make each swipe wait.
    if (reduced || matchMedia("(hover: none) and (pointer: coarse)").matches) return;
    const lenis = new Lenis({ autoRaf: true });
    setLenis(lenis);
    /* An in-site link click starts a navigation: drop the wheel momentum first (see stopSmoothScroll). */
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest("a");
      if (a && a.origin === location.origin && !a.hash) lenis.reset();
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      setLenis(null);
      lenis.destroy();
    };
  }, [reduced]);
  /* ...and once more when the new page is in, so Lenis starts from where Next put the page. */
  useLayoutEffect(() => stopSmoothScroll(), [pathname]);
  return null;
}
