"use client";
import Lenis from "lenis";
import { useEffect } from "react";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { setLenis } from "@/lib/scroll";

export function SmoothScroll() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ autoRaf: true });
    setLenis(lenis);
    return () => {
      setLenis(null);
      lenis.destroy();
    };
  }, [reduced]);
  return null;
}
