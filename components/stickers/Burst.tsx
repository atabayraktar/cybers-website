import { Sticker, stroke, type StickerProps } from "./Sticker";

const points = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  const r = i % 2 ? 34 : 46;
  return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`;
}).join(" ");

export function Burst({ color = "var(--c-1)", ...p }: StickerProps) {
  return (
    <Sticker {...p}>
      <svg viewBox="0 0 100 100" className="size-full">
        <polygon points={points} fill={color} {...stroke} />
        <path d="M36 44v6M64 44v6M38 62q12 8 24 0" fill="none" {...stroke} />
      </svg>
    </Sticker>
  );
}
