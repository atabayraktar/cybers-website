import Link from "next/link";
import { Scatter } from "@/components/stickers/Scatter";
import { CatPaw } from "@/components/stickers/CatPaw";
import { Star } from "@/components/stickers/Star";
import { PixelHeart } from "@/components/stickers/PixelHeart";
import { SLOT } from "@/lib/theme/slots";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { LEGAL, SOCIALS } from "@/lib/site";
import { Logo } from "./Logo";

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
          { s: CatPaw, at: "right-[16%] bottom-4", size: 52, angle: 10, desktop: true },
          { s: PixelHeart, at: "left-[40%] top-2", size: 48, angle: 6, desktop: true },
        ]}
      />
      <div className="relative z-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
        <Logo className="h-auto w-[clamp(9rem,16vw,18rem)]" />
        <nav aria-label="Sosyal medya" className="flex flex-wrap gap-x-6 gap-y-0 font-mono text-sm">
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              className={link}
              rel="noopener noreferrer"
              target="_blank"
            >
              <SocialIcon name={s.label} className="mr-1.5 size-5" />
              {s.label}
            </a>
          ))}
        </nav>
        <nav aria-label="Yasal" className="flex flex-wrap gap-x-6 gap-y-0 font-mono text-sm">
          {LEGAL.map((l) => (
            <Link key={l.href} href={l.href} className={link}>
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <p className="relative z-10 mt-10 font-mono text-xs">
        © {new Date().getFullYear()} cyber&apos;s atelier. ceramic.exe — unique pieces — handbuilt
      </p>
    </footer>
  );
}
