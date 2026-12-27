import Image from "next/image";
import type { CSSProperties } from "react";

/** The atelier's own drawings, cut out: public/stickers/<name>.webp. */
export const STICKERS = [
  "amphora",
  "bowl",
  "candle",
  "ceramics",
  "computer",
  "conch",
  "cool-cat",
  "crown-toast",
  "dog",
  "fish-bag",
  "flower-mug",
  "handmade",
  "heart-mug",
  "heart-plate",
  "heart",
  "jam",
  "laptop",
  "leaves",
  "local-shop",
  "palette",
  "pink-bowl",
  "plant-vase",
  "pottery",
  "rocking-cat",
  "shell",
  "shopping-bag",
  "skate-cat",
  "snail",
  "spoon",
  "starfish",
  "striped-vase",
  "tools",
  "tote",
  "urchin",
  "wand",
  "wizard-cat",
  "workshops",
] as const;
export type StickerName = (typeof STICKERS)[number];

export const stickerSrc = (name: StickerName) => `/stickers/${name}.webp`;

/** One sticker, fitted into a size x size box: soft shadow, seeded tilt, hover wobble. */
export function Sticker({
  name,
  angle = 0,
  size = 96,
  className = "",
}: {
  name: StickerName;
  /** Index 0-15 into the seeded angle table (--r-N). */
  angle?: number;
  size?: number;
  className?: string;
}) {
  const style = { "--r": `var(--r-${angle % 16})`, width: size, height: size } as CSSProperties;
  return (
    <span aria-hidden className={`sticker ${className}`} style={style}>
      <Image
        src={stickerSrc(name)}
        alt=""
        unoptimized
        width={size}
        height={size}
        className="size-full object-contain"
      />
    </span>
  );
}
