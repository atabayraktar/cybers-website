"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Phones and tablets: horizontal swiper, one event per view, native scroll-snap,
 * plus prev/next buttons and a counter. Each child must be a full-width snapping <li>.
 * lg+: the same list is the side-by-side row as before, with no controls.
 */
export function EventSwiper({ count, children }: { count: number; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const el = ref.current!;
    const onScroll = () => setAt(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const go = (i: number) => {
    const el = ref.current!;
    el.scrollTo({ left: Math.max(0, Math.min(count - 1, i)) * el.clientWidth, behavior: "smooth" });
  };
  const btn =
    "grid size-11 place-items-center bg-ink font-mono text-lg text-white transition-opacity disabled:opacity-30";

  return (
    <div className="relative z-10">
      <ul
        ref={ref}
        aria-label="Etkinlikler"
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] lg:snap-none lg:flex-wrap lg:overflow-visible"
      >
        {children}
      </ul>
      {count > 1 && (
        <div className="lane-pad flex items-center gap-2 py-4 font-mono text-sm lg:hidden">
          <button
            type="button"
            aria-label="Önceki etkinlik"
            className={btn}
            disabled={at === 0}
            onClick={() => go(at - 1)}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Sonraki etkinlik"
            className={btn}
            disabled={at >= count - 1}
            onClick={() => go(at + 1)}
          >
            →
          </button>
          <span aria-live="polite" className="ml-2 tabular-nums">
            {at + 1} / {count}
          </span>
        </div>
      )}
    </div>
  );
}
