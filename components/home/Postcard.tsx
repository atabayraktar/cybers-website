import Image from "next/image";

/**
 * Picture postcard: white border, photo, a perforated stamp and a wavy postmark on top, a short
 * mono caption underneath. Without `src` the photo area shows a placeholder (atelier photos come later).
 */
export function Postcard({
  src,
  alt,
  caption,
  tilt,
  slot,
}: {
  src?: string;
  alt: string;
  caption: string;
  tilt: number;
  /** Palette slot for the stamp and the empty photo area. */
  slot: number;
}) {
  return (
    <figure
      style={{ rotate: `${tilt}deg` }}
      className="relative w-full bg-[#fbf8f1] p-[5%] pb-0 text-ink shadow-[0_8px_0_rgb(0_0_0/0.18)]"
    >
      <div
        className="relative aspect-[4/3] overflow-hidden"
        style={{ background: `var(--c-${slot})`, color: `var(--c-${slot}-on)` }}
      >
        {src ? (
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(min-width: 1024px) 24vw, 40vw"
            className="object-cover"
          />
        ) : (
          <span className="absolute inset-0 grid place-items-center font-mono text-[0.65rem] sm:text-xs">
            [atölye fotoğrafı]
          </span>
        )}
      </div>

      {/* stamp: perforated edge from a radial mask, then the postmark rings and waves over its corner */}
      <div
        aria-hidden
        className="absolute right-[2%] top-[2%] w-[24%] rotate-3 bg-[#fbf8f1] p-[3px] [mask:radial-gradient(circle_at_center,transparent_2px,#000_2.5px)_-3px_-3px/6px_6px_round] sm:p-1"
      >
        <div
          className="grid aspect-[4/5] place-items-center font-display text-[clamp(0.6rem,1.4vw,1.1rem)] leading-none"
          style={{
            background: `var(--c-${(slot + 7) % 16})`,
            color: `var(--c-${(slot + 7) % 16}-on)`,
          }}
        >
          &lt;c&gt;
        </div>
      </div>
      <svg
        aria-hidden
        viewBox="0 0 120 40"
        className="absolute right-[16%] top-[17%] w-[38%] text-ink/70"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <circle cx="20" cy="20" r="16" />
        <circle cx="20" cy="20" r="11" strokeWidth="1" />
        {[12, 20, 28].map((y) => (
          <path key={y} d={`M40 ${y} q8 -5 16 0 t16 0 t16 0 t16 0 t16 0`} />
        ))}
      </svg>

      <figcaption className="px-1 py-[4%] font-mono text-[0.65rem] leading-tight sm:text-xs">
        {caption}
      </figcaption>
    </figure>
  );
}
