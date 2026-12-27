import { PixelHeart } from "@/components/stickers/PixelHeart";

/** Lined-notebook note about the atelier: punched holes along the top, paper grain, tilt, a sticker. */
export function NoteCard({ title, text, slot }: { title: string; text: string; slot: number }) {
  return (
    <article
      style={{
        rotate: "-2deg",
        backgroundColor: `var(--c-${slot})`,
        color: `var(--c-${slot}-on)`,
      }}
      className="paper relative w-full rounded-(--r) px-[8%] pb-5 pt-9 font-mono text-xs leading-relaxed shadow-[0_8px_0_rgb(0_0_0/0.18)] sm:pb-6 sm:pt-10 sm:text-sm"
    >
      <div aria-hidden className="absolute inset-x-[7%] top-2.5 flex justify-between sm:top-3">
        {[0, 1, 2, 3].map((n) => (
          <span
            key={n}
            className="size-2.5 rounded-full bg-brand shadow-[inset_0_2px_3px_rgb(0_0_0/0.45),0_1px_0_rgb(255_255_255/0.35)] sm:size-3"
          />
        ))}
      </div>
      <PixelHeart
        size={48}
        angle={8}
        className="absolute -right-3 -top-5"
        color={`var(--c-${(slot + 7) % 16})`}
      />
      <h3 className="font-display text-xl leading-tight sm:text-2xl">{title}</h3>
      <p className="mt-3 whitespace-pre-line">{text}</p>
    </article>
  );
}
