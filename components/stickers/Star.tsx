import { Sticker, stroke, type StickerProps } from "./Sticker";

export function Star({ color = "var(--c-2)", ...p }: StickerProps) {
  return (
    <Sticker {...p}>
      <svg viewBox="0 0 100 100" className="size-full">
        <path
          d="M50 6l12 28 30 3-23 20 7 30-26-16-26 16 7-30L8 37l30-3z"
          fill={color}
          {...stroke}
        />
      </svg>
    </Sticker>
  );
}
