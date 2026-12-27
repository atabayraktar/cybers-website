"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { trailRects } from "@/lib/ascii/trailRects";

type Img = { src: string; alt: string };
const POOL = 16;
const MAX = 8; // visible tiles
const STEP = 30; // mouse: one tile per 30 Manhattan px of travel (nightkidz)
const STEP_TOUCH = 40;
const IDLE = 180; // ms after the last move before the stack drains
const GAP = 150; // ms between drained tiles, oldest first

/**
 * Nightkidz-style trail: a pool of 16 square tiles toggled with display, hard-edged, each new one on
 * top. Each tile exists twice: normal and inverted inside the logo mask (negative-logo effect); both
 * copies receive identical direct style writes, no React state while moving.
 */
export default function MouseTrail({ images }: { images: Img[] }) {
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);
  const len = images.length;

  useEffect(() => {
    const hero = a.current?.parentElement;
    if (
      !hero ||
      !a.current ||
      !b.current ||
      !len ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    hero.style.touchAction = "pan-y";
    const layers = [a.current, b.current];
    a.current.querySelectorAll("img").forEach((i) => i.decode().catch(() => {}));
    const slots = (i: number) => layers.map((l) => l.children[i] as HTMLElement);
    const live: number[] = [];
    let rect: DOMRect | null = null; // measured at the next move, not on every scroll step
    let D = 0,
      P = 0,
      lx = NaN,
      ly = NaN,
      idle = 0,
      drain = 0;
    let side = 0; // tile side in px, measured on first show and on resize
    const measure = () => {
      rect = null;
      side = 0;
    };
    // the masked, inverted copy is only a layer while photos are out
    const negative = b.current;
    const showNegative = () => void (negative.style.display = live.length ? "" : "none");
    showNegative();
    const hide = (i: number) => {
      trailRects.delete(i);
      slots(i).forEach((el) => (el.style.display = "none"));
    };
    const stack = () =>
      live.forEach((t, k) => slots(t).forEach((el) => (el.style.zIndex = String(10 + k))));
    const dropOldest = () => {
      const t = live.shift();
      if (t !== undefined) hide(t);
      showNegative();
      drain = live.length ? window.setTimeout(dropOldest, GAP) : 0;
    };
    const move = (e: PointerEvent) => {
      const touch = e.pointerType === "touch";
      if (touch && e.buttons === 0) return;
      clearTimeout(idle);
      clearTimeout(drain);
      idle = window.setTimeout(dropOldest, IDLE);
      D += Number.isNaN(lx) ? 0 : Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly);
      lx = e.clientX;
      ly = e.clientY;
      // nightkidz: D keeps accumulating and the threshold is step * P, so a tile drops every `step` px
      if (D < (touch ? STEP_TOUCH : STEP) * P) return;
      const t = P++;
      if (P >= POOL) {
        P = 0;
        D = -(touch ? STEP_TOUCH : STEP);
      }
      const at = live.indexOf(t);
      if (at >= 0) live.splice(at, 1);
      live.push(t);
      if (live.length > MAX) hide(live.shift()!);
      showNegative();
      rect ??= hero.getBoundingClientRect();
      const x = e.clientX - rect.left,
        y = e.clientY - rect.top;
      for (const el of slots(t)) {
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.display = "block";
      }
      side ||= slots(t)[0].offsetWidth;
      trailRects.set(t, { x, y, s: side });
      stack();
    };
    const leave = () => (lx = ly = NaN);
    const opts = { passive: true } as const;
    hero.addEventListener("pointermove", move, opts);
    hero.addEventListener("pointerleave", leave, opts);
    window.addEventListener("resize", measure, opts);
    window.addEventListener("scroll", measure, opts);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
      clearTimeout(idle);
      clearTimeout(drain);
      trailRects.clear();
    };
  }, [len]);

  const tiles = (hidden: boolean) =>
    Array.from({ length: len ? POOL : 0 }, (_, i) => {
      const img = images[i % len];
      return (
        <div
          key={i}
          className="trail-tile absolute hidden aspect-square w-[clamp(88px,10.5vw,184px)] -translate-x-1/2 -translate-y-1/2 pointer-coarse:w-[24vw]"
          style={{ scale: 1 }}
        >
          <Image
            src={img.src}
            alt={hidden ? "" : img.alt}
            fill
            loading="eager"
            sizes="(pointer: coarse) 24vw, 10.5vw"
            className="object-cover"
            draggable={false}
          />
        </div>
      );
    });

  return (
    <>
      <div ref={a} className="pointer-events-none absolute inset-0 z-20 overflow-clip">
        {tiles(false)}
      </div>
      <div
        ref={b}
        aria-hidden
        className="hero-negative pointer-events-none absolute inset-0 z-30 overflow-clip"
      >
        {tiles(true)}
      </div>
    </>
  );
}
