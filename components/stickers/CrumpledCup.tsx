import { Sticker, stroke, type StickerProps } from "./Sticker";

export function CrumpledCup({ color = "var(--c-5)", ...p }: StickerProps) {
  return (
    <Sticker {...p}>
      <svg viewBox="0 0 100 100" className="size-full">
        <path
          d="M22 18q-4 6 2 14t-2 16 2 14 6 14h40q4-8 6-14t2-14-2-16 2-14q-2-6-28-6t-28 6z"
          fill={color}
          {...stroke}
        />
        <ellipse cx="50" cy="18" rx="28" ry="6" fill="#fff" fillOpacity="0.55" {...stroke} />
        <path
          d="M30 40q8 4 4 12M62 36q-6 6 2 14M40 66q10 4 20 0"
          fill="none"
          {...stroke}
          strokeWidth="2"
        />
      </svg>
    </Sticker>
  );
}
