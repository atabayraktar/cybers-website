import { Sticker, stroke, type StickerProps } from "./Sticker";

export function HandbuiltBadge({ color = "var(--c-8)", ...p }: StickerProps) {
  return (
    <Sticker {...p}>
      <svg viewBox="0 0 100 100" className="size-full">
        <defs>
          <path id="badge-arc" d="M50 50m-33 0a33 33 0 1 1 66 0a33 33 0 1 1 -66 0" />
        </defs>
        <circle cx="50" cy="50" r="44" fill={color} {...stroke} />
        <circle cx="50" cy="50" r="26" fill="#fff" {...stroke} strokeWidth="2" />
        <text
          fontSize="11"
          fontWeight="700"
          letterSpacing="2"
          fill="#111"
          fontFamily="var(--font-mono-face), monospace"
        >
          <textPath href="#badge-arc">handbuilt * handbuilt *</textPath>
        </text>
        <path d="M40 54q10 12 20 0M42 44v4M58 44v4" fill="none" {...stroke} strokeWidth="2.5" />
      </svg>
    </Sticker>
  );
}
