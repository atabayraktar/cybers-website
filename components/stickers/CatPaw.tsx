import { Sticker, stroke, type StickerProps } from "./Sticker";

export function CatPaw({ color = "var(--c-9)", ...p }: StickerProps) {
  return (
    <Sticker {...p}>
      <svg viewBox="0 0 100 100" className="size-full">
        <path
          d="M50 52c-16 0-28 14-24 28 3 10 14 8 24 8s21 2 24-8c4-14-8-28-24-28z"
          fill={color}
          {...stroke}
        />
        <ellipse
          cx="22"
          cy="46"
          rx="9"
          ry="12"
          fill={color}
          {...stroke}
          transform="rotate(-20 22 46)"
        />
        <ellipse
          cx="40"
          cy="30"
          rx="9"
          ry="12"
          fill={color}
          {...stroke}
          transform="rotate(-6 40 30)"
        />
        <ellipse
          cx="60"
          cy="30"
          rx="9"
          ry="12"
          fill={color}
          {...stroke}
          transform="rotate(6 60 30)"
        />
        <ellipse
          cx="78"
          cy="46"
          rx="9"
          ry="12"
          fill={color}
          {...stroke}
          transform="rotate(20 78 46)"
        />
      </svg>
    </Sticker>
  );
}
