"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { scrollToSection } from "@/lib/scroll";
import { Logo } from "./Logo";

/**
 * Corner logo for all pages: ink, or the [data-corner-color] of the section under it, which is white on
 * the dark heroes and the blue about section only (client, 2026-12-28).
 * On hover the < > brackets open outward and spring back; no idle animation.
 */
export function CornerLogo() {
  const ref = useRef<HTMLAnchorElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const el = ref.current!;
    let raf = 0;
    let shown = "";
    el.style.color = "";
    const update = () => {
      raf = 0;
      // where the logo rests, not where it is now: on phones the header slides off the screen and back,
      // and a colour read up there belongs to the section before (white logo on cream)
      const y = el.closest("header")!.offsetTop + el.offsetTop + el.offsetHeight / 2;
      let color = "";
      for (const s of document.querySelectorAll<HTMLElement>("[data-corner-color]")) {
        const b = s.getBoundingClientRect();
        if (b.top <= y && b.bottom > y) color = s.dataset.cornerColor!;
      }
      if (color !== shown) el.style.color = shown = color;
    };
    const queue = () => {
      raf ||= requestAnimationFrame(update);
    };
    update();
    // it also appears (phones, past the hero) and shrinks without a scroll
    const size = new ResizeObserver(queue);
    size.observe(el);
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, [pathname]);

  return (
    <Link
      ref={ref}
      href="/"
      data-corner-logo
      aria-label="cyber's, ana sayfa"
      onClick={(e) => {
        // already home: glide to the top instead of re-navigating to the same page
        if (pathname !== "/") return;
        e.preventDefault();
        history.replaceState(null, "", "/");
        scrollToSection("hero");
      }}
      className="logo-open block w-[clamp(7rem,10vw,10rem)] py-2 -my-2 text-ink transition-[width] duration-200 max-lg:group-data-[shrunk=true]/hdr:w-[4.75rem]"
    >
      <Logo className="h-auto w-full" />
    </Link>
  );
}
