"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/layout/Logo";

gsap.registerPlugin(ScrollTrigger);

/**
 * Big centered logo (the page h1). On lg+ it flies into the corner-logo slot while scrolling (scrub),
 * measured First (centered) to Last (corner svg), then hands over to the real corner logo and nav.
 * On the way its colour goes from the hero's logo colour to ink, the corner logo's colour.
 * CSS vars --logo-x/y/w on the hero also drive the negative mask in MouseTrail.
 */
export function HeroLogoFlip() {
  const logo = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = logo.current!;
    const hero = el.closest<HTMLElement>(".hero")!;
    const root = document.documentElement;
    const mm = gsap.matchMedia();

    mm.add("(min-width: 80rem) and (prefers-reduced-motion: no-preference)", () => {
      const px = (v: number) => `${v.toFixed(1)}px`;
      const first = { x: 0, y: 0, w: 0 };
      const measure = () => {
        hero.removeAttribute("data-flip");
        ["x", "y", "w"].forEach((k) => hero.style.removeProperty(`--logo-${k}`));
        const h = hero.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        Object.assign(first, { x: r.left - h.left, y: r.top - h.top, w: r.width });
        hero.dataset.flip = "on";
      };
      const apply = (p: number) => {
        const h = hero.getBoundingClientRect();
        const c = document.querySelector("[data-corner-logo] svg")!.getBoundingClientRect();
        const lerp = (a: number, b: number) => a + (b - a) * p;
        hero.style.setProperty("--logo-x", px(lerp(first.x, c.left - h.left)));
        hero.style.setProperty("--logo-y", px(lerp(first.y, c.top - h.top)));
        hero.style.setProperty("--logo-w", px(lerp(first.w, c.width)));
        el.style.color = `color-mix(in srgb, var(--ink) ${(p * 100).toFixed(1)}%, var(--c-hero-on))`;
        const landed = p > 0.995;
        if (landed !== (root.dataset.landed === "1")) {
          if (landed) root.dataset.landed = "1";
          else delete root.dataset.landed;
          hero.toggleAttribute("data-landed", landed);
        }
      };
      measure();
      apply(0);
      const state = { p: 0 };
      const tween = gsap.to(state, {
        p: 1,
        ease: "power2.inOut",
        onUpdate: () => apply(state.p),
        scrollTrigger: {
          trigger: hero,
          start: 0,
          end: () => window.innerHeight * 0.55,
          scrub: 0.35,
          invalidateOnRefresh: true,
          onRefreshInit: () => {
            measure();
            apply(state.p);
          },
        },
      });
      return () => {
        tween.kill();
        el.style.color = "";
        hero.removeAttribute("data-flip");
        hero.removeAttribute("data-landed");
        delete root.dataset.landed;
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <h1 ref={logo} className="hero-logo z-10">
      <Logo className="h-auto w-full" />
      <span className="sr-only">cyber&apos;s studio, ceramic.exe</span>
    </h1>
  );
}
