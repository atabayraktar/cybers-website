import { CatPaw } from "@/components/stickers/CatPaw";
import { HandbuiltBadge } from "@/components/stickers/HandbuiltBadge";
import { Star } from "@/components/stickers/Star";
import { Smiley } from "@/components/stickers/Smiley";
import { Scatter } from "@/components/stickers/Scatter";
import { SLOT } from "@/lib/theme/slots";
import { HeroStage } from "./HeroStage";

type Img = { src: string; alt: string };

/** Landing screen. Hides the corner logo and nav on lg+ until the big logo has flown into the corner. */
export function Hero({ images }: { images: Img[] }) {
  return (
    <section
      id="hero"
      data-section="hero"
      data-surface-on="var(--c-hero-on)"
      className="hero relative isolate min-h-[calc(100dvh-var(--infobar-h))] touch-pan-y bg-hero text-hero-on"
    >
      <style>{`@media (min-width:64rem) and (prefers-reduced-motion:no-preference){html:not([data-landed]) [data-corner-logo],html:not([data-landed]) [data-side-nav]{opacity:0;visibility:hidden}}`}</style>
      <HeroStage images={images} />
      <div aria-hidden className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
        <Scatter
          surface={SLOT.hero}
          spots={[
            { s: Star, at: "right-[5%] top-24", size: 110, angle: 4 },
            {
              s: HandbuiltBadge,
              at: "bottom-6 left-[4%] lg:left-[calc(var(--lane)+2%)]",
              size: 100,
              angle: 9,
            },
            { s: CatPaw, at: "bottom-10 right-[8%]", size: 72, angle: 13, desktop: true },
            { s: Smiley, at: "left-[42%] top-6", size: 64, angle: 2, desktop: true },
          ]}
        />
      </div>
    </section>
  );
}
