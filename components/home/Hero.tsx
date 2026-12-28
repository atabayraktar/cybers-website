import { HeroStage } from "./HeroStage";

type Img = { src: string; alt: string };

/**
 * Landing screen. svh, not dvh: a phone's address bar sliding away must not resize the hero while scrolling,
 * that would rebuild the scene.
 * Hides the corner logo and nav on lg+ until the big logo has flown into the corner.
 */
export function Hero({ images }: { images: Img[] }) {
  return (
    <section
      id="hero"
      data-section="hero"
      data-corner-color="var(--c-hero-corner)"
      className="hero relative isolate min-h-[calc(100svh-var(--infobar-h))] touch-pan-y bg-hero text-hero-on"
    >
      <style>{`@media (min-width:80rem) and (prefers-reduced-motion:no-preference){html:not([data-landed]) [data-corner-logo],html:not([data-landed]) [data-side-nav]{opacity:0;visibility:hidden}}`}</style>
      <HeroStage images={images} />
    </section>
  );
}
