"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { POOL_SIZE } from "@/lib/theme/palette";
import { scrollToSection } from "@/lib/scroll";
import { NAV } from "@/lib/site";

export function SideNav() {
  const pathname = usePathname();
  const [section, setSection] = useState("hero");
  /* A clicked item stays lit until the visitor scrolls: a short last section may never reach mid-screen. */
  const picked = useRef(false);

  useEffect(() => {
    if (pathname !== "/") return;
    const els = [...document.querySelectorAll<HTMLElement>("[data-section]")];
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach(
          (e) =>
            e.isIntersecting &&
            !picked.current &&
            setSection((e.target as HTMLElement).dataset.section!),
        ),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const release = () => {
      picked.current = false;
    };
    const events = ["wheel", "touchmove", "keydown"] as const;
    events.forEach((n) => addEventListener(n, release, { passive: true }));
    return () => {
      io.disconnect();
      release();
      events.forEach((n) => removeEventListener(n, release));
    };
  }, [pathname]);

  const isActive = (item: (typeof NAV)[number]) =>
    item.section ? pathname === "/" && section === item.section : pathname.startsWith(item.href);

  return (
    <nav
      aria-label="Ana menü"
      data-side-nav
      className="flex flex-col items-start gap-1 sm:max-lg:flex-row font-mono text-xs tracking-[0.02em] transition-[gap,font-size] duration-200 max-lg:group-data-[shrunk=true]/hdr:gap-0.5 max-lg:group-data-[shrunk=true]/hdr:text-[10px] max-lg:group-data-[shrunk=true]/hdr:leading-3.5"
    >
      {NAV.map((item, i) => {
        const slot = (i * 3 + 2) % POOL_SIZE;
        const active = isActive(item);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            data-active={active}
            style={
              {
                "--hover": `var(--c-${slot})`,
                "--hover-on": `var(--c-${slot}-on)`,
              } as React.CSSProperties
            }
            onClick={(e) => {
              if (pathname === "/" && item.section) {
                e.preventDefault();
                picked.current = true;
                setSection(item.section);
                scrollToSection(item.section);
              }
            }}
            className="bg-ink px-2.5 py-1.5 text-white transition-[background-color,color,padding] duration-150 max-lg:-my-2 max-lg:border-y-8 max-lg:border-transparent max-lg:bg-clip-padding max-lg:group-data-[shrunk=true]/hdr:px-1.5 max-lg:group-data-[shrunk=true]/hdr:py-1 hover:bg-(--hover) hover:text-(--hover-on) data-[active=true]:bg-(--hover) data-[active=true]:text-(--hover-on)"
          >
            <ScrambleText text={item.label} trigger="hover" />
          </Link>
        );
      })}
    </nav>
  );
}
