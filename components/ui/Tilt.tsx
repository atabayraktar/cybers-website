"use client";
import { useEffect, useRef } from "react";

const STIFFNESS = 170;
const DAMPING = 12;
const MAX_DEG = 9;

/**
 * Mouse-only 3D tilt driven by a small rAF spring (slight overshoot, settles by itself).
 * Like Kosa Merch, the card itself stays put: only the inner `[data-tilt-target]` (the product photo)
 * tilts and lifts. Without a target the wrapper tilts.
 */
export function Tilt({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const target = () => ref.current?.querySelector<HTMLElement>("[data-tilt-target]") ?? ref.current;
  const s = useRef({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, t: 0, raf: 0 });

  const step = (now: number) => {
    const o = s.current;
    const el = target();
    if (!el) return;
    const dt = Math.min((now - o.t) / 1000, 1 / 30);
    o.t = now;
    o.vx += (STIFFNESS * (o.tx - o.x) - DAMPING * o.vx) * dt;
    o.vy += (STIFFNESS * (o.ty - o.y) - DAMPING * o.vy) * dt;
    o.x += o.vx * dt;
    o.y += o.vy * dt;
    const rest =
      Math.abs(o.tx - o.x) + Math.abs(o.ty - o.y) + Math.abs(o.vx) + Math.abs(o.vy) < 0.02;
    if (rest && o.tx === 0 && o.ty === 0) {
      el.style.transform = "";
      o.raf = 0;
      return;
    }
    const lift = Math.min(1, (Math.abs(o.x) + Math.abs(o.y)) / MAX_DEG);
    el.style.transform = `perspective(600px) translateY(${-lift * 6}px) rotateY(${o.x}deg) rotateX(${o.y}deg) rotateZ(${o.x * -0.35}deg) scale(${1 + lift * 0.04})`;
    o.raf = rest ? 0 : requestAnimationFrame(step);
  };
  const kick = () => {
    const o = s.current;
    if (o.raf) return;
    o.t = performance.now();
    o.raf = requestAnimationFrame(step);
  };

  useEffect(() => {
    const o = s.current;
    return () => cancelAnimationFrame(o.raf);
  }, []);

  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const r = el.getBoundingClientRect();
    s.current.tx = ((e.clientX - r.left) / r.width - 0.5) * MAX_DEG;
    s.current.ty = -((e.clientY - r.top) / r.height - 0.5) * MAX_DEG;
    kick();
  };
  const reset = () => {
    s.current.tx = 0;
    s.current.ty = 0;
    kick();
  };
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={reset} className={className}>
      {children}
    </div>
  );
}
