"use client";
import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { mugShards } from "@/lib/ascii/models/brokenMug";
import { stepShards, type ShardBody, type ShardPointer } from "@/lib/ascii/shardPhysics";

/** Monospace glyph box: width 0.6em, line-height 1.2em, 46 x 22 cells. */
const MUG_W = 46 * 0.6;
const MUG_H = 22 * 1.2;
const SPREAD = 1.06;
/** Fixed small tilts so the pieces look cracked apart even when static. */
const TILT = [-4, 3, -2, 4, -3, 2, -5];

/**
 * 404 mug: the ASCII mug cut into shards that use the hero physics (pointer and touch repulsion,
 * damping, wall bounce, spring home). Reduced motion: static, no listeners, no loop.
 */
export function BrokenMug() {
  const shards = useMemo(() => mugShards(), []);
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = stage.current!;
    const nodes = [...el.querySelectorAll<HTMLElement>("[data-shard]")];
    let bodies: ShardBody[] = [];
    let w = 0,
      h = 0,
      pointer: ShardPointer = null,
      raf = 0,
      last = 0;

    const paint = () =>
      bodies.forEach((b, i) => {
        const dx = b.x - b.hx,
          dy = b.y - b.hy;
        const turn = Math.max(-40, Math.min(40, dx * 0.12 - dy * 0.05));
        nodes[i].style.translate =
          `calc(-50% + ${(b.hx - w / 2).toFixed(1)}px + ${dx.toFixed(1)}px) calc(-50% + ${(b.hy - h / 2).toFixed(1)}px + ${dy.toFixed(1)}px)`;
        nodes[i].style.rotate = `${(TILT[i % TILT.length] + turn).toFixed(2)}deg`;
      });

    const layout = () => {
      const r = el.getBoundingClientRect();
      w = r.width;
      h = r.height;
      const fs = Math.max(6, Math.min(20, (w * 0.82) / MUG_W, (h * 0.82) / MUG_H));
      el.style.setProperty("--shard-fs", `${fs}px`);
      const mw = MUG_W * fs,
        mh = MUG_H * fs;
      bodies = shards.map((s) => {
        const hx = w / 2 + (s.cx - 0.5) * mw * SPREAD;
        const hy = h / 2 + (s.cy - 0.5) * mh * SPREAD;
        return { hx, hy, x: hx, y: hy, vx: 0, vy: 0, hw: mw * 0.14, hh: mh * 0.14 };
      });
      paint();
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const moving = stepShards(bodies, dt, w, h, pointer);
      paint();
      raf = moving || pointer ? requestAnimationFrame(frame) : 0;
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const aim = (e: PointerEvent) => {
      if (e.pointerType === "touch" && e.buttons === 0 && e.type === "pointermove") return;
      const r = el.getBoundingClientRect();
      pointer = {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
        radius: e.pointerType === "touch" ? 130 : 190,
      };
      wake();
    };
    const clear = () => {
      pointer = null;
      wake();
    };

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(el);
    if (!reduced) {
      addEventListener("pointermove", aim);
      addEventListener("pointerdown", aim);
      addEventListener("pointerup", clear);
      addEventListener("pointercancel", clear);
      document.documentElement.addEventListener("mouseleave", clear);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("pointermove", aim);
      removeEventListener("pointerdown", aim);
      removeEventListener("pointerup", clear);
      removeEventListener("pointercancel", clear);
      document.documentElement.removeEventListener("mouseleave", clear);
    };
  }, [shards, reduced]);

  return (
    <div
      ref={stage}
      aria-hidden
      className="relative h-[min(34rem,64dvh)] w-full max-w-4xl touch-pan-y select-none"
    >
      {shards.map((s, i) => (
        <pre
          key={i}
          data-shard
          className="absolute left-1/2 top-1/2 m-0 -translate-1/2 font-mono text-[length:var(--shard-fs,9px)] leading-[1.2]"
        >
          {s.text}
        </pre>
      ))}
    </div>
  );
}
