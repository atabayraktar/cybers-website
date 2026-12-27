"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { scrollToSection } from "@/lib/scroll";
import { Logo } from "./Logo";

/**
 * Corner logo for all pages. Takes the -on color of whichever [data-surface-on] section is under it
 * (the header is fixed on lg+), ink otherwise. On hover the < > brackets open outward and spring back; no idle animation.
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
      const r = el.getBoundingClientRect();
      const y = r.top + r.height / 2;
      let on = "";
      for (const s of document.querySelectorAll<HTMLElement>("[data-surface-on]")) {
        const b = s.getBoundingClientRect();
        if (b.top <= y && b.bottom > y) on = s.dataset.surfaceOn ?? "";
      }
      if (on !== shown) el.style.color = shown = on;
    };
    const queue = () => {
      raf ||= requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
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
