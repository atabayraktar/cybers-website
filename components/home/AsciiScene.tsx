"use client";
import { useEffect, useRef } from "react";
import { createEngine, RAMP, type Engine } from "@/lib/ascii/engine";
import { createGLRenderer } from "@/lib/ascii/glRenderer";
import { triBuilders } from "@/lib/ascii/tri";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";

/**
 * Hero ASCII ceramics. Base canvas sits behind everything in the surface's -on color.
 * The overlay canvas sits above the trail photos (z-25, below the negative logo) and is blended with
 * `difference`: the engine draws only the glyphs that fall on a photo, in white, so they read as a negative.
 */
export default function AsciiScene() {
  const ref = useRef<HTMLCanvasElement>(null);
  const over = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const seed = Number(document.documentElement.dataset.seed ?? 1);
    let engine: Engine | undefined;
    let gone = false;
    void createGLRenderer(triBuilders, RAMP.length).then((gl) => {
      if (gone) gl?.destroy();
      else engine = createEngine(ref.current!, { reduced, seed, overlay: over.current, gl });
    });
    return () => {
      gone = true;
      engine?.destroy();
    };
  }, [reduced]);
  return (
    <>
      <div className="absolute inset-0 z-0 overflow-clip">
        <canvas ref={ref} aria-hidden className="absolute inset-0 size-full text-hero-on" />
      </div>
      <canvas
        ref={over}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[25] size-full mix-blend-difference"
      />
    </>
  );
}
