"use client";
import { useEffect, useRef } from "react";

const INTERACTIVE = "a,button,[role=button],summary,label,select,[data-cursor=hover]";
const TEXT = "input,textarea,[contenteditable=true]";

/** Negative dot cursor: white + mix-blend-difference. Off on touch and reduced motion. */
export function CursorDot() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const ok =
      matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || !ok) return;
    const root = document.documentElement;
    root.classList.add("cursor-dot-on");
    let x = -100,
      y = -100,
      tx = x,
      ty = y,
      scale = 1,
      raf = 0;
    const show = (v: boolean) => {
      el.style.opacity = v ? "1" : "0";
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      const t = e.target as Element | null;
      if (t?.closest(TEXT)) return show(false);
      show(true);
      scale = t?.closest(INTERACTIVE) ? 1.8 : 1;
    };
    const press = (down: boolean) => () => {
      el.dataset.pressed = String(down);
    };
    const [down, up] = [press(true), press(false)];
    const leave = () => show(false);
    const tick = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      const s = el.dataset.pressed === "true" ? scale * 0.75 : scale;
      el.style.transform = `translate3d(${x - 8}px,${y - 8}px,0) scale(${s})`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    addEventListener("pointermove", move);
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    root.addEventListener("mouseleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      root.removeEventListener("mouseleave", leave);
      root.classList.remove("cursor-dot-on");
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[2147483647] size-4 rounded-full bg-white opacity-0 mix-blend-difference transition-opacity duration-200"
    />
  );
}
