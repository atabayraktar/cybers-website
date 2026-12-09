import { Sticker, stroke, type StickerProps } from "./Sticker";

export function Minike({ color = "#FFE27A", ...p }: StickerProps) {
  return (
    <Sticker {...p}>
      <svg viewBox="0 0 100 100" className="size-full">
        <path
          d="M14 14l22 14q14-4 28 0l22-14 4 38q2 30-40 36Q8 82 10 52z"
          fill={color}
          {...stroke}
        />
        <path d="M34 66q16 22 32 0q-6 20-16 20t-16-20z" fill="#fff" stroke="none" />
        <path d="M44 28q6-8 12 0" fill="none" {...stroke} stroke="#fff" strokeWidth="6" />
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
