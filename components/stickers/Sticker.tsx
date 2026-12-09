import type { CSSProperties, ReactNode } from "react";

export type StickerProps = {
  /** Index 0-15 into the seeded angle table (--r-N). */
  angle?: number;
  /** Fill color, defaults to a pool slot. Any CSS color. */
  color?: string;
  size?: number;
  className?: string;
};

/** Shared sticker shell: white outline, soft shadow, seeded tilt, hover wobble. */
export function Sticker({
  angle = 0,
  size = 96,
  className = "",
  children,
}: StickerProps & { children: ReactNode }) {
  const style = { "--r": `var(--r-${angle % 16})`, width: size, height: size } as CSSProperties;
  return (
    <span aria-hidden className={`sticker ${className}`} style={style}>
      {children}
    </span>
  );
}

export const INK = "#111";
export const stroke = {
  stroke: INK,
  strokeWidth: 3,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;
