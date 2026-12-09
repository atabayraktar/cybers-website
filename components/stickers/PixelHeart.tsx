import { Sticker, stroke, type StickerProps } from "./Sticker";

export function PixelHeart({ color = "var(--c-12)", ...p }: StickerProps) {
  return (
    <Sticker {...p}>
      <svg viewBox="0 0 100 100" className="size-full" shapeRendering="crispEdges">
        <path
          d="M20 20h20v10h20V20h20v10h10v20H90v10H80v10H70v10H60v10H40V80H30V70H20V60H10V30h10z"
          transform="translate(0 0)"
          fill={color}
          {...stroke}
          strokeLinejoin="miter"
        />
        <path d="M24 34h10v10H24z" fill="#fff" />
      </svg>
    </Sticker>
  );
}
