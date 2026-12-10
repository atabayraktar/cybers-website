"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CornerLogo } from "./CornerLogo";
import { HeaderActions } from "./HeaderActions";
import { SideNav } from "./SideNav";

/**
 * Fixed header on every size. Below lg the stacked menu shrinks once the page scrolls, and on the
 * home page the corner logo waits until the big hero logo has scrolled away (no double logo).
 * Other pages get an in-flow spacer below lg so the fixed stack never covers the first content.
 */
export function SiteHeader() {
  const home = usePathname() === "/";
  const [shrunk, setShrunk] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  // below lg: hidden while scrolling down, back on the first scroll up
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      const dy = y - last;
      last = y;
      if (y < 120) setHidden(false);
      else if (dy > 4) setHidden(true);
      else if (dy < -2) setHidden(false);
      setShrunk((s) => (s ? y > 16 : y > 72));
      const hero = document.getElementById("hero");
      setPastHero(home && !!hero && y > hero.offsetHeight - 140);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [home]);

  return (
    <>
      <header
        data-home={home}
        data-shrunk={shrunk}
        data-past-hero={pastHero}
        data-hidden={hidden}
        className="group/hdr pointer-events-none fixed inset-x-0 top-(--infobar-h) z-[60] px-[clamp(1rem,2vw,2.5rem)] pt-4 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] max-lg:data-[hidden=true]:-translate-y-[calc(100%+var(--infobar-h))] max-lg:data-[hidden=true]:[&_*]:pointer-events-none"
      >
        <div className="pointer-events-auto flex w-max flex-col gap-3 transition-[gap] duration-200 max-lg:group-data-[shrunk=true]/hdr:gap-2">
          <CornerLogo />
          <SideNav />
        </div>
        <HeaderActions />
      </header>
      {!home && <div aria-hidden className="h-52 lg:hidden" />}
    </>
  );
}
