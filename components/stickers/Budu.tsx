import { Sticker, stroke, type StickerProps } from "./Sticker";

export function Budu({ color = "#F2A23C", ...p }: StickerProps) {
  return (
    <Sticker {...p}>
      <svg viewBox="0 0 100 100" className="size-full">
        <path
          d="M14 14l22 14q14-4 28 0l22-14 4 38q2 30-40 36Q8 82 10 52z"
          fill={color}
          {...stroke}
        />
        <path
          d="M50 30v12M36 34q4 6 2 10M64 34q-4 6-2 10"
          fill="none"
          {...stroke}
          stroke="#b9650c"
        />
        <ellipse cx="38" cy="56" rx="4" ry="6" fill="#111" />
        <ellipse cx="62" cy="56" rx="4" ry="6" fill="#111" />
        <path
          d="M46 68h8l-4 4zM50 72q-5 7-11 3M50 72q5 7 11 3"
          fill="#f59ab4"
          {...stroke}
          strokeWidth="2.5"
        />
      </svg>
    </Sticker>
  );
}
