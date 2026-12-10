"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { scrollToSection } from "@/lib/scroll";
import { Logo } from "./Logo";

/** Footer wordmark: same bracket-open hover as the corner logo; goes home, or scrolls to the top when already there. */
export function FooterLogo() {
  const pathname = usePathname();
  return (
    <Link
      href="/"
      aria-label="cyber's, ana sayfa"
      onClick={(e) => {
        if (pathname !== "/") return;
        e.preventDefault();
        history.replaceState(null, "", "/");
        scrollToSection("hero");
      }}
      className="logo-open block w-[clamp(6.5rem,16vw,18rem)]"
    >
      <Logo className="h-auto w-full" />
    </Link>
  );
}
