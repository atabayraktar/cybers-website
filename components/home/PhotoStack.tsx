"use client";
import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";

/** Resting place by depth in the pile: [x %, y %, tilt deg]. The covered prints stick out on both sides. */
const REST = [
  [0, 0, -2],
  [7, 1, 6],
  [-7, 2, -8],
  [2, -5, 3],
] as const;
/** How far a print has to be pulled to come off the pile (px), and how long it takes to clear it (ms). */
const PULL = 36;
const OFF = 260;

/**
 * A loose pile of photo prints instead of a slider: pull or tap the top one and it swings out, then
 * slips under the pile. Direction does not matter, the pile goes round. The marks below pick one.
 */
export function PhotoStack({
  images,
  title,
  className = "",
}: {
  images: string[];
  title: string;
  className?: string;
}) {
  const n = images.length;
  const [top, setTop] = useState(0);
  const [dx, setDx] = useState(0);
  const [held, setHeld] = useState(false);
  /** Side the top print is leaving to; 0 while the pile rests. */
  const [out, setOut] = useState(0);
  const start = useRef<number | null>(null);

  const flip = (side: number) => {
    if (n < 2 || out) return;
    setOut(side);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        setTop((t) => (t + 1) % n);
        setOut(0);
      },
      still ? 0 : OFF,
    );
  };
  const drop = (e: PointerEvent, cancelled = false) => {
    if (start.current === null) return;
    const d = e.clientX - start.current;
    start.current = null;
    setHeld(false);
    setDx(0);
    if (cancelled) return;
    if (Math.abs(d) > PULL) flip(Math.sign(d));
    else if (Math.abs(d) < 5) flip(1);
  };

  return (
    <div className={className}>
      <div
        className={`relative aspect-4/5 w-full touch-pan-y select-none ${n > 1 ? "cursor-grab active:cursor-grabbing" : ""}`}
        onPointerDown={(e) => {
          if (n < 2 || out || e.button) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = e.clientX;
          setHeld(true);
        }}
        onPointerMove={(e) => start.current !== null && setDx(e.clientX - start.current)}
        onPointerUp={(e) => drop(e)}
        onPointerCancel={(e) => drop(e, true)}
      >
        {images.map((src, i) => {
          const depth = (i - top + n) % n;
          const [x, y, tilt] = REST[Math.min(depth, REST.length - 1)];
          const front = depth === 0;
          const move =
            front && out
              ? `translate(${out * 112}%, -4%) rotate(${out * 16}deg)`
              : front && held
                ? `translate(${dx}px, ${-Math.abs(dx) * 0.06}px) rotate(${tilt + dx * 0.07}deg)`
                : `translate(${x}%, ${y}%) rotate(${tilt}deg)`;
          return (
            <div
              key={src}
              aria-hidden={!front}
              style={{ transform: move, zIndex: n - depth }}
              className={`absolute inset-0 overflow-hidden border-4 border-white bg-white shadow-[0_6px_0_rgb(0_0_0/0.18)] motion-reduce:transition-none ${front && held ? "" : front && out ? "transition-transform duration-[260ms] ease-out" : "transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"}`}
            >
              <Image
                src={src}
                alt={front ? title : ""}
                fill
                draggable={false}
                sizes="(min-width:900px) 20vw, 40vw"
                className="object-cover"
              />
            </div>
          );
        })}
      </div>
      {n > 1 && (
        <div className="relative z-10 mt-3 flex justify-center cols:mt-4">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`${title}, ${i + 1}. fotoğraf`}
              aria-current={i === top}
              onClick={() => i !== top && !out && setTop(i)}
              className="group/mark grid size-6 place-items-center sm:size-7"
            >
              <span
                className={`size-2 bg-current transition-[rotate,scale,opacity] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${i === top ? "rotate-45 scale-150" : "opacity-45 group-hover/mark:scale-125 group-hover/mark:opacity-100"}`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
