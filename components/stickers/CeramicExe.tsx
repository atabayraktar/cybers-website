import { Sticker, stroke, type StickerProps } from "./Sticker";

export function CeramicExe({ color = "var(--c-0)", ...p }: StickerProps) {
  return (
    <Sticker {...p}>
      <svg viewBox="0 0 100 100" className="size-full">
        <path d="M22 8h40l18 18v66H22z" fill="#fff" {...stroke} />
        <path d="M62 8v18h18" fill={color} {...stroke} />
        <rect
          x="30"
          y="38"
          width="42"
          height="26"
          rx="4"
          fill={color}
          {...stroke}
          strokeWidth="2.5"
        />
        <text
          x="51"
          y="55"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#111"
          fontFamily="var(--font-mono-face), monospace"
        >
          .exe
        </text>
        <text
          x="51"
          y="82"
          textAnchor="middle"
          fontSize="9"
          fill="#111"
          fontFamily="var(--font-mono-face), monospace"
        >
          ceramic
        </text>
      </svg>
    </Sticker>
  );
}
