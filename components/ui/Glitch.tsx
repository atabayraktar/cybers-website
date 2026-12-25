"use client";
import { useEffect, useRef } from "react";

const FRAMES: Keyframe[] = [
  { clipPath: "inset(0 0 70% 0)", translate: "-4px 0" },
  { clipPath: "inset(45% 0 10% 0)", translate: "4px 1px" },
  { clipPath: "inset(10% 0 40% 0)", translate: "-2px 0" },
  { clipPath: "inset(0)", translate: "0 0" },
];

const split = (px: number) =>
  `drop-shadow(${px}px 0 0 rgb(255 61 200 / 0.85)) drop-shadow(${-px}px 0 0 rgb(0 200 255 / 0.85))`;
/** One row tuning in: colour channels pull apart, the row slips sideways, then everything locks. */
const ROW: Keyframe[] = [
  {
    offset: 0,
    opacity: 0.15,
    translate: "-18px 0",
    transform: "skewX(-14deg)",
    filter: split(9),
    clipPath: "inset(0 -20px 65% -20px)",
  },
  {
    offset: 0.22,
    opacity: 1,
    translate: "10px 0",
    transform: "skewX(7deg)",
    filter: split(6),
    clipPath: "inset(35% -20px 0 -20px)",
  },
  {
    offset: 0.45,
    opacity: 0.75,
    translate: "-5px 0",
    transform: "skewX(-3deg)",
    filter: split(4),
    clipPath: "inset(-10px -20px -10px -20px)",
  },
  {
    offset: 0.7,
    opacity: 1,
    translate: "2px 0",
    transform: "skewX(1deg)",
    filter: split(2),
    clipPath: "inset(-10px -20px -10px -20px)",
  },
  {
    offset: 1,
    opacity: 1,
    translate: "0 0",
    transform: "skewX(0)",
    filter: split(0),
    clipPath: "inset(-10px -20px -10px -20px)",
  },
];

/**
 * Wrapper that glitches in on mount and whenever `trigger` changes (no remount, so focus stays).
 * With `rows` (a selector) the matching rows tune in one after another instead, on changes only.
 */
export function Glitch({
  trigger,
  rows,
  className,
  children,
}: {
  trigger?: unknown;
  rows?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef(trigger);
  useEffect(() => {
    if (rows && last.current === trigger) return;
    last.current = trigger;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (rows) {
      const all = [...(ref.current?.querySelectorAll<HTMLElement>(rows) ?? [])].map((el, i) =>
        el.animate(ROW, { duration: 420, delay: i * 45, easing: "ease-out", fill: "backwards" }),
      );
      return () => all.forEach((a) => a.cancel());
    }
    const a = ref.current?.animate(FRAMES, { duration: 320, easing: "steps(2, end)" });
    return () => a?.cancel();
  }, [trigger, rows]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
