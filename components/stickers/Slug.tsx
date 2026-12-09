import { Sticker, stroke, type StickerProps } from "./Sticker";

export function Slug({ color = "var(--c-3)", ...p }: StickerProps) {
  return (
    <Sticker {...p}>
      <svg viewBox="0 0 100 100" className="size-full">
        <path
          d="M8 76q0-16 14-16h6q-4-24 14-30t24 4q8 14 2 30h12q10 0 12 12t-10 14H18q-10 0-10-14z"
          fill={color}
          {...stroke}
        />
        <path d="M44 34q-2-14 4-22M60 36q4-14 12-18" fill="none" {...stroke} />
        <circle cx="48" cy="10" r="4" fill="#111" />
        <circle cx="72" cy="16" r="4" fill="#111" />
        <circle cx="52" cy="46" r="3" fill="#111" />
        <circle cx="66" cy="46" r="3" fill="#111" />
        <path d="M54 54q4 4 8 0" fill="none" {...stroke} strokeWidth="2.5" />
      </svg>
    </Sticker>
  );
}
