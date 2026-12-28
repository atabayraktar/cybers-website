"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { scrollToSection } from "@/lib/scroll";
import { Logo } from "./Logo";

/**
 * Corner logo for all pages, always ink (client, 2026-12-28).
 * On hover the < > brackets open outward and spring back; no idle animation.
 */
export function CornerLogo() {
  const pathname = usePathname();

  return (
    <Link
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
