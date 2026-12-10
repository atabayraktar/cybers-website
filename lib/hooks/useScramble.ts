"use client";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { buildPlan, frameAt, scrambleDuration } from "./scramble";
import { useInViewOnce } from "./useInViewOnce";
import { useReducedMotion } from "./useReducedMotion";

export type ScrambleTrigger = "mount" | "inView" | "hover";

/** Returns the string to paint. `ref` must be on the element (inView) or inside the hover host. */
export function useScramble(
  text: string,
  trigger: ScrambleTrigger,
  ref: RefObject<HTMLElement | null>,
) {
  const reduced = useReducedMotion();
  const hover = trigger === "hover";
  const [display, setDisplay] = useState(() =>
    hover ? text : frameAt(text, buildPlan(text, scrambleDuration(text.length)), 0),
  );
  const raf = useRef(0);
  const inView = useInViewOnce(ref);
  // a text swap (tab title, price) shows the new text at once, then only a quick scramble
  const [prevText, setPrevText] = useState(text);
  const [swapped, setSwapped] = useState(false);
  if (text !== prevText) {
    setPrevText(text);
    setDisplay(text);
    setSwapped(true);
  }

  const play = useCallback(
    (duration: number) => {
      cancelAnimationFrame(raf.current);
      const plan = buildPlan(text, duration);
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = now - t0;
        setDisplay(frameAt(text, plan, t));
        if (t < duration) raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    },
    [text],
  );

  useEffect(() => {
    if (!reduced && (trigger === "mount" || (trigger === "inView" && inView)))
      play(swapped ? 250 : scrambleDuration(text.length));
    return () => cancelAnimationFrame(raf.current);
  }, [trigger, inView, reduced, text, play, swapped]);

  useEffect(() => {
    if (!hover || reduced) return;
    const el = ref.current;
    const host = el?.closest<HTMLElement>("a,button,[data-scramble-host]") ?? el?.parentElement;
    if (!host) return;
    const on = () => play(250);
    host.addEventListener("mouseenter", on);
    host.addEventListener("focus", on);
    return () => {
      host.removeEventListener("mouseenter", on);
      host.removeEventListener("focus", on);
    };
  }, [hover, reduced, ref, play]);

  return reduced ? text : display;
}
