import { Sticker, stroke, type StickerProps } from "./Sticker";

export function Smiley({ color = "var(--c-2)", ...p }: StickerProps) {
  return (
    <Sticker {...p}>
      <svg viewBox="0 0 100 100" className="size-full">
        <circle cx="50" cy="50" r="42" fill={color} {...stroke} />
        <path d="M35 38v12M65 38v12M28 62q22 24 44 0" fill="none" {...stroke} />
      </svg>
    </Sticker>
  );
}
