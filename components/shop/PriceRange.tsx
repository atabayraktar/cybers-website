"use client";
import { useState } from "react";
import { formatTL } from "@/lib/cart/calc";

type Props = {
  lo: number;
  hi: number;
  step?: number;
  min?: number;
  max?: number;
  /** Called on release (pointer up, key up, blur) so the URL is not rewritten on every drag frame. */
  onCommit: (min?: number, max?: number) => void;
};

/**
 * Dual-thumb price slider: two native range inputs stacked on one custom track (keyboard and screen
 * readers keep working). 2px INK track, pastel filled segment, square thumbs (styles in globals.css).
 */
export function PriceRange({ lo, hi, step = 50, min, max, onCommit }: Props) {
  const ext: [number, number] = [min ?? lo, max ?? hi];
  const [val, setVal] = useState(ext);
  // keep in step with the URL (reset button, back/forward) without an effect
  const [seen, setSeen] = useState(ext.join());
  if (seen !== ext.join()) {
    setSeen(ext.join());
    setVal(ext);
  }
  const [a, b] = val;
  const span = hi - lo || 1;
  const pa = (a - lo) / span;
  const pb = (b - lo) / span;
  const commit = () => onCommit(a > lo ? a : undefined, b < hi ? b : undefined);
  const release = { onPointerUp: commit, onKeyUp: commit, onBlur: commit };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between font-mono text-sm tabular-nums">
        <span>{formatTL(a)}</span>
        <span aria-hidden className="opacity-50">
          —
        </span>
        <span>{formatTL(b)}</span>
      </div>
      <div className="relative h-5">
        <div
          aria-hidden
          className="absolute inset-x-[10px] top-1/2 h-0.5 -translate-y-1/2 bg-ink"
        />
        <div
          aria-hidden
          className="absolute top-1/2 h-1.5 -translate-y-1/2 bg-c2 ring-2 ring-ink"
          style={{
            left: `calc(10px + (100% - 20px) * ${pa})`,
            right: `calc(10px + (100% - 20px) * ${1 - pb})`,
          }}
        />
        <input
          type="range"
          aria-label="En düşük fiyat"
          min={lo}
          max={hi}
          step={step}
          value={a}
          onChange={(e) => setVal([Math.min(Number(e.target.value), b), b])}
          {...release}
          className={`range-dual ${a >= hi - step ? "z-20" : "z-10"}`}
        />
        <input
          type="range"
          aria-label="En yüksek fiyat"
          min={lo}
          max={hi}
          step={step}
          value={b}
          onChange={(e) => setVal([a, Math.max(Number(e.target.value), a)])}
          {...release}
          className="range-dual z-10"
        />
      </div>
    </div>
  );
}
