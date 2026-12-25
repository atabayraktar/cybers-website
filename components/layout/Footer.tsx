import Image from "next/image";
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

const PAYMENTS = [
  { src: "/payment/iyzico.svg", alt: "iyzico ile Öde", width: 98 },
  { src: "/payment/mastercard.svg", alt: "Mastercard", width: 42 },
  { src: "/payment/visa.svg", alt: "Visa", width: 64 },
  { src: "/payment/amex.svg", alt: "American Express", width: 44 },
  { src: "/payment/troy.svg", alt: "Troy", width: 60 },
] as const;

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
      {/* phones: logo | social icons, legal links | payment logos, then the copyright.
          md+: logo, copyright and socials stacked on the left; legal links over payment logos on the right */}
      <div className="relative z-10 grid grid-cols-[minmax(0,auto)_1fr_auto] items-center gap-y-6 [grid-template-areas:'logo_social_social'_'legal_legal_pay'_'copy_copy_copy'] md:grid-cols-[minmax(0,1fr)_auto] md:gap-x-12 md:gap-y-4 md:[grid-template-areas:'logo_legal'_'copy_legal'_'social_pay']">
        <div className="[grid-area:logo]">
          <FooterLogo />
        </div>
        <nav
          aria-label="Sosyal medya"
          className="flex justify-end gap-x-1 font-mono text-sm [grid-area:social] max-[319px]:gap-x-0 md:justify-start md:max-[959px]:-ml-2 min-[960px]:gap-x-6"
        >
          {SOCIALS.map((s, i) => (
            <a
              key={s.label}
              href={s.href}
              style={hoverVar(i)}
              aria-label={s.label}
              className={`${link} min-h-11 max-[959px]:min-w-10 max-[959px]:justify-center max-[319px]:min-w-8`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <SocialIcon
                name={s.label}
                mono
                className="size-6 min-[960px]:mr-2 min-[960px]:size-[1.15rem]"
              />
              <span aria-hidden className="max-[959px]:hidden">
                {s.label}
              </span>
            </a>
          ))}
        </nav>
        <nav
          aria-label="Yasal"
          className="flex flex-col font-mono text-[clamp(0.625rem,3.1vw,0.75rem)] whitespace-nowrap [grid-area:legal] md:items-end md:self-end"
        >
          {LEGAL.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              style={hoverVar(SOCIALS.length + i)}
              className={`${link} min-h-8`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        {/* iyzico requires its own, Visa and Mastercard logos; artwork cropped from their official band */}
        <ul className="grid w-[clamp(5.5rem,30vw,8.5rem)] grid-cols-2 place-items-center gap-x-3 gap-y-4 [grid-area:pay] md:flex md:w-auto md:justify-end md:gap-x-7">
          {PAYMENTS.map((p) => (
            <li key={p.src} className="first:col-span-2">
              <Image src={p.src} alt={p.alt} width={p.width} height={32} className="h-auto" />
            </li>
          ))}
        </ul>
        <div
          style={ataLight}
          className="flex flex-col items-center gap-1 text-center font-mono text-xs leading-relaxed [grid-area:copy] md:max-w-[22rem] md:items-start md:text-left"
        >
          <p>
            © {new Date().getFullYear()} cyber&apos;s atelier. ceramic.exe — unique pieces —
            handbuilt
          </p>
          <MadeByAta />
        </div>
      </div>
    </footer>
  );
}
