"use client";
import { useEffect, useRef } from "react";

const FRAMES: Keyframe[] = [
  { clipPath: "inset(0 0 70% 0)", translate: "-4px 0" },
  { clipPath: "inset(45% 0 10% 0)", translate: "4px 1px" },
  { clipPath: "inset(10% 0 40% 0)", translate: "-2px 0" },
  { clipPath: "inset(0)", translate: "0 0" },
];

/** Wrapper that glitches in on mount and whenever `trigger` changes (no remount, so focus stays). */
export function Glitch({
  trigger,
  className,
  children,
}: {
  trigger?: unknown;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = ref.current?.animate(FRAMES, { duration: 320, easing: "steps(2, end)" });
    return () => a?.cancel();
  }, [trigger]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
