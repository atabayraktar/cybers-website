"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";

/**
 * Scroll parallax scope. Children with data-speed drift at their own rate (scrubbed to scroll, so it
 * rides Lenis' smoothed window scroll); data-spin adds a slight rotation. Off under reduced motion.
 */
export function Parallax({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !ref.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(ref);
    const build = (phone: boolean) => {
      ref
        .current!.querySelectorAll<HTMLElement>("[data-speed]")
        .forEach((el) => void (el.style.willChange = "transform"));
      ref.current!.querySelectorAll<HTMLElement>("[data-speed]").forEach((el) => {
        const speed = Number((phone && el.dataset.speedPhone) || el.dataset.speed);
        const spin = Number(el.dataset.spin ?? 0);
        gsap.fromTo(
          el,
          { y: speed * 500, rotation: -spin },
          {
            y: speed * -500,
            rotation: spin,
            ease: "none",
            scrollTrigger: {
              trigger: el.closest("section"),
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    };
    mm.add("(width < 40rem)", () => build(true));
    mm.add("(width >= 40rem)", () => build(false));
    return () => mm.revert();
  }, [reduced]);
  return (
    <div ref={ref} className="contents">
      {children}
    </div>
  );
}
