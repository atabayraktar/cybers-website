import { Sticker, stroke, type StickerProps } from "./Sticker";

export function Brush({ color = "var(--c-6)", ...p }: StickerProps) {
  return (
    <Sticker {...p}>
      <svg viewBox="0 0 100 100" className="size-full">
        <g transform="rotate(40 50 50)">
          <rect x="44" y="6" width="12" height="52" rx="6" fill={color} {...stroke} />
          <rect x="42" y="54" width="16" height="12" fill="#d8d8d8" {...stroke} />
          <path d="M42 66h16q4 18-8 28-12-10-8-28z" fill="var(--c-12)" {...stroke} />
        </g>
      </svg>
    </Sticker>
  );
}
