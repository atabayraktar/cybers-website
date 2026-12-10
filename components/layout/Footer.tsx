import Link from "next/link";
import { Scatter } from "@/components/stickers/Scatter";
import { CatPaw } from "@/components/stickers/CatPaw";
import { Star } from "@/components/stickers/Star";
import { PixelHeart } from "@/components/stickers/PixelHeart";
import { SLOT } from "@/lib/theme/slots";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { LEGAL, SOCIALS } from "@/lib/site";
import { FooterLogo } from "./FooterLogo";

const link =
  "inline-flex min-h-11 items-center underline-offset-4 transition-opacity hover:opacity-60";

export function Footer() {
  return (
    <footer
      data-surface-on="var(--c-footer-on)"
      className="relative overflow-hidden border-t-2 border-ink bg-footer px-[clamp(1.25rem,4vw,5rem)] py-10 text-footer-on"
    >
      <Scatter
        surface={SLOT.footer}
        spots={[
          { s: Star, at: "left-[24%] top-3", size: 64, angle: 3 },
          { s: CatPaw, at: "left-[44%] bottom-5", size: 52, angle: 10, desktop: true },
          { s: PixelHeart, at: "left-[40%] top-2", size: 48, angle: 6, desktop: true },
        ]}
      />
      {/* two rows: logo | socials, then the copyright line centred against the legal links */}
      <div className="relative z-10 grid gap-x-12 gap-y-8 md:grid-cols-[1fr_auto] md:gap-y-6">
        <FooterLogo />
        <nav
          aria-label="Sosyal medya"
          className="flex flex-wrap gap-x-6 gap-y-0 self-end font-mono text-sm md:justify-end"
        >
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              className={link}
              {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <SocialIcon name={s.label} mono className="mr-2 size-[1.15rem]" />
              {s.label}
            </a>
          ))}
        </nav>
        <p className="order-last max-w-[22rem] self-center font-mono text-xs leading-relaxed md:order-none">
          © {new Date().getFullYear()} cyber&apos;s atelier. ceramic.exe — unique pieces — handbuilt
        </p>
        <nav
          aria-label="Yasal"
          className="grid grid-cols-1 gap-x-8 self-center font-mono text-xs sm:grid-cols-2 md:text-right"
        >
          {LEGAL.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="inline-flex min-h-8 items-center underline-offset-4 transition-opacity hover:opacity-60 md:justify-end"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
