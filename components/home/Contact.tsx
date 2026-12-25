import { CrumpledCup } from "@/components/stickers/CrumpledCup";
import { PixelHeart } from "@/components/stickers/PixelHeart";
import { Scatter, type Spot } from "@/components/stickers/Scatter";
import { Smiley } from "@/components/stickers/Smiley";
import { Star } from "@/components/stickers/Star";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { SOCIALS } from "@/lib/site";
import { CREAM_SLOT, pickSlots, SLOT } from "@/lib/theme/slots";

/** One shape per link so the row reads as a sheet of die-cut stickers, not a button bar. */
const SHAPES = [
  "rounded-full",
  "rounded-[2.5rem]",
  "rounded-[58%_42%_52%_48%/50%_58%_42%_50%]",
  "rounded-[42%_58%_46%_54%/58%_44%_56%_42%]",
];
const TILTS = [-6, 4, -3, 6];
/** Few, deliberate stickers: the link stickers are the composition. */
const SPOTS: Spot[] = [
  { s: Star, at: "right-[6%] top-24", size: 120, angle: 3 },
  { s: PixelHeart, at: "right-[4%] bottom-[8%]", size: 80, angle: 6, desktop: true },
  {
    s: CrumpledCup,
    at: "left-[3%] bottom-[3%] lg:left-[calc(var(--lane)+2%)]",
    size: 92,
    angle: 14,
  },
  { s: Smiley, at: "left-[46%] top-[10%]", size: 64, angle: 5, desktop: true },
];

export function Contact() {
  const slots = pickSlots(SOCIALS.length, { start: 1, step: 5, avoid: [SLOT.contact, CREAM_SLOT] });
  return (
    <section
      id="iletisim"
      data-section="iletisim"
      data-surface-on="var(--c-contact-on)"
      className="lane-pad relative flex flex-col gap-10 overflow-hidden bg-contact py-20 land:gap-5 land:py-10 lg:min-h-[44rem] text-contact-on"
    >
      <Scatter spots={SPOTS} surface={SLOT.contact} />
      <h2 className="relative z-10 font-display text-[clamp(2.5rem,8vw,7rem)] leading-none">
        <ScrambleText text="bize ulaşın" trigger="inView" />
      </h2>
      <ul className="relative z-10 grid grid-cols-2 items-start gap-x-4 gap-y-8 sm:max-w-[64rem] sm:grid-cols-4 sm:gap-x-[3%] sm:pt-6 land:max-w-[46rem] land:pt-2">
        {SOCIALS.map((s, i) => (
          <li key={s.label} className={i % 2 ? "sm:mt-[18%]" : ""}>
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                background: `var(--c-${slots[i]})`,
                color: `var(--c-${slots[i]}-on)`,
                rotate: `${TILTS[i]}deg`,
              }}
              className={`group @container relative mx-auto flex aspect-square w-full max-w-56 flex-col items-center justify-center gap-1.5 border-[6px] border-white font-mono shadow-[0_3px_0_rgb(0_0_0/0.08),0_10px_0_rgb(0_0_0/0.16)] transition-[translate,rotate,box-shadow,scale] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-3 hover:rotate-0 hover:scale-105 hover:shadow-[0_3px_0_rgb(0_0_0/0.08),0_20px_0_rgb(0_0_0/0.16)] ${SHAPES[i]}`}
            >
              <span
                style={{ rotate: `${-TILTS[i] * 1.6}deg` }}
                className="grid size-[44cqw] place-items-center rounded-[14cqw] bg-white shadow-[0_4px_0_rgb(0_0_0/0.15)] transition-[rotate,scale] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:rotate-[-10deg]! group-hover:scale-110"
              >
                <SocialIcon name={s.label} className="size-[27cqw]" />
              </span>
              <span className="mt-[1cqw] text-[clamp(0.75rem,9cqw,1rem)] font-bold">{s.label}</span>
              <span className="max-w-[86%] text-center text-[clamp(0.55rem,6.4cqw,0.7rem)] leading-tight opacity-75">
                {s.handle.split("\n").map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
