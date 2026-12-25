import type { ComponentType } from "react";
import type { StickerProps } from "@/components/stickers/Sticker";

const TILT = [-4, 3.5, -2, 3];

/** Lined-notebook note: punched holes along the top, paper grain, tilt, a sticker instead of a number. */
export function NoteCard({
  who,
  text,
  index,
  slot,
  sticker: Badge,
}: {
  who: string;
  text: string;
  index: number;
  slot: number;
  sticker: ComponentType<StickerProps>;
}) {
  return (
    <article
      style={{
        rotate: `${TILT[index % TILT.length]}deg`,
        backgroundColor: `var(--c-${slot})`,
        color: `var(--c-${slot}-on)`,
      }}
      className="paper relative w-full rounded-(--r) px-[8%] pb-5 pt-9 font-mono text-[0.7rem] leading-snug shadow-[0_8px_0_rgb(0_0_0/0.18)] sm:pb-6 sm:pt-10 sm:text-[clamp(0.7rem,1.4vw,0.875rem)]"
    >
      <div aria-hidden className="absolute inset-x-[7%] top-2.5 flex justify-between sm:top-3">
        {[0, 1, 2, 3].map((n) => (
          <span
            key={n}
            className="size-2.5 rounded-full bg-brand shadow-[inset_0_2px_3px_rgb(0_0_0/0.45),0_1px_0_rgb(255_255_255/0.35)] sm:size-3"
          />
        ))}
      </div>
      <Badge
        size={48}
        angle={index * 5 + 2}
        className="absolute -right-3 -top-5"
        color={`var(--c-${(slot + 7) % 16})`}
      />
      <p>{text}</p>
      <p className="mt-3 font-bold">{who}</p>
    </article>
  );
}
