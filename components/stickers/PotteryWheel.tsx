import { Sticker, stroke, type StickerProps } from "./Sticker";

export function PotteryWheel({ color = "var(--c-4)", ...p }: StickerProps) {
  return (
    <Sticker {...p}>
      <svg viewBox="0 0 100 100" className="size-full">
        <ellipse cx="50" cy="72" rx="38" ry="12" fill={color} {...stroke} />
        <path d="M44 72v10h12V72" fill="#fff" {...stroke} />
        <path
          d="M32 24q-2 14 6 20-8 6-8 18 20 8 40 0 0-12-8-18 8-6 6-20q-18-6-36 0z"
          fill="var(--c-7)"
          {...stroke}
        />
        <path d="M12 72q0 8 38 8t38-8" fill="none" {...stroke} strokeWidth="2" />
      </svg>
    </Sticker>
  );
}
