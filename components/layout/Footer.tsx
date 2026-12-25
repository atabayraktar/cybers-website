import Link from "next/link";
import { Scatter } from "@/components/stickers/Scatter";
import { CatPaw } from "@/components/stickers/CatPaw";
import { Star } from "@/components/stickers/Star";
import { PixelHeart } from "@/components/stickers/PixelHeart";
import { SLOT } from "@/lib/theme/slots";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { LEGAL, SOCIALS } from "@/lib/site";
import MadeByAta from "@/components/MadeByAta";
import { FooterLogo } from "./FooterLogo";

/** The signature's light-surface colours (its defaults are for dark footers). */
const ataLight = {
  "--ata-ink": "#000",
  "--ata-glow": "#7B2CBF",
  "--ata-shadow": "0 0 6px rgb(157 78 221 / .55), 0 0 16px rgb(157 78 221 / .35)",
} as React.CSSProperties;

/** Hover colours, one per link: vivid, and at least 4.5:1 on the footer's light ground. */
const HOVER = [
  "#D6006C",
  "#7B2CBF",
  "#D61F1F",
  "#0001FC",
  "#00795C",
  "#B93C00",
  "#0070A3",
  "#A300B3",
] as const;
const hoverVar = (i: number) => ({ "--h": HOVER[i % HOVER.length] }) as React.CSSProperties;

const link =
  "inline-flex items-center transition-colors duration-150 hover:text-(--h) focus-visible:text-(--h) active:text-(--h)";

export function Footer() {
  return (
    <footer
      data-surface-on="var(--c-footer-on)"
      className="relative overflow-hidden border-t-2 border-ink bg-footer px-[clamp(1.25rem,4vw,5rem)] py-10 text-footer-on max-sm:in-[body:has([data-bottom-bar])]:pb-28"
    >
      <Scatter
        surface={SLOT.footer}
        spots={[
          { s: Star, at: "left-[24%] top-3", size: 64, angle: 3 },
          { s: CatPaw, at: "left-[44%] bottom-5", size: 52, angle: 10, desktop: true },
          { s: PixelHeart, at: "left-[40%] top-2", size: 48, angle: 6, desktop: true },
        ]}
      />
      {/* logo | socials, then the copyright line centred against the legal links;
          phones: logo | icon row, legal links under them, copyright last */}
      <div className="relative z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-6 md:gap-x-12">
        <FooterLogo />
        <nav
          aria-label="Sosyal medya"
          className="flex justify-end gap-x-1 font-mono text-sm md:flex-wrap md:gap-x-6 md:self-end"
        >
          {SOCIALS.map((s, i) => (
            <a
              key={s.label}
              href={s.href}
              style={hoverVar(i)}
              aria-label={s.label}
              className={`${link} min-h-11 max-md:min-w-10 max-md:justify-center`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <SocialIcon name={s.label} mono className="size-6 md:mr-2 md:size-[1.15rem]" />
              <span aria-hidden className="max-md:hidden">
                {s.label}
              </span>
            </a>
          ))}
        </nav>
        <div
          style={ataLight}
          className="order-last col-span-2 flex max-w-[22rem] flex-col items-center gap-1 self-center justify-self-center text-center font-mono text-xs leading-relaxed md:order-none md:col-span-1 md:items-start md:justify-self-start md:text-left"
        >
          <p>
            © {new Date().getFullYear()} cyber&apos;s atelier. ceramic.exe — unique pieces —
            handbuilt
          </p>
          <MadeByAta />
        </div>
        <nav
          aria-label="Yasal"
          className="col-span-2 grid grid-cols-2 gap-x-6 gap-y-1 self-center text-center font-mono text-xs md:col-span-1 md:gap-x-8 md:text-right"
        >
          {LEGAL.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              style={hoverVar(SOCIALS.length + i)}
              className={`${link} min-h-8 justify-center md:justify-end`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
