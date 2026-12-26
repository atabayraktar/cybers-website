import Image from "next/image";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { Button } from "@/components/ui/Button";
import type { EventItem } from "@/lib/api/types";
import { CREAM_SLOT as CREAM, hoverSlot, pickSlot } from "@/lib/theme/slots";

/** Stand-ins for events saved without a photo. */
const FALLBACK = [
  "trail-1-cup",
  "trail-4-vase",
  "trail-3-bowl",
  "trail-2-mug",
  "trail-5-plate",
  "trail-6-slug",
].map((n) => `/placeholders/trail/${n}.jpg`);

type Variant = {
  /** Image corner shape, every size. */
  shape: string;
  /** Image size + placement in the column layout (`cols`). */
  mask: string;
  /** Title overlaps the image instead of sitting under it (column layout). */
  overlap?: boolean;
};
const VARIANTS: Variant[] = [
  { shape: "rounded-full", mask: "cols:ml-auto cols:w-[min(62%,15rem)]" },
  { shape: "rotate-[4deg]", mask: "cols:mr-auto cols:aspect-[4/3] cols:w-[78%]", overlap: true },
  { shape: "rounded-[50%]", mask: "cols:ml-auto cols:aspect-[2/3] cols:w-40" },
  {
    shape: "rounded-[62%_38%_55%_45%/48%_58%_42%_52%]",
    mask: "cols:mr-auto cols:w-[min(70%,16rem)]",
  },
  { shape: "-rotate-[3deg]", mask: "cols:ml-auto cols:aspect-[5/4] cols:w-[86%]", overlap: true },
  { shape: "rounded-[50%]", mask: "cols:mx-auto cols:aspect-[5/4] cols:w-[70%]", overlap: true },
];

export function EventBox({
  event: e,
  index,
  slot,
  near,
  rowStart,
  past,
}: {
  event: EventItem;
  index: number;
  slot: number;
  /** Neighbour box colours: the hover colour must not match them either. */
  near: number[];
  /** First box of a desktop row: its colour runs under the side nav to the screen edge. */
  rowStart: boolean;
  past: boolean;
}) {
  const v = VARIANTS[index % VARIANTS.length];
  /** Row layout zigzags: every second box has its photo on the right. */
  const flip = index % 2 === 1;
  const hover = hoverSlot(slot, [CREAM, ...near]);
  const hl = pickSlot(slot + 3 + (index % 4), [slot, hover, CREAM]);
  const date = new Date(`${e.date}T00:00:00`).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
  });
  const when = e.time ? `${date} · ${e.time}` : date;
  const title = (
    <h3
      style={{ rotate: `${index % 2 ? 1.5 : -1.5}deg` }}
      className={`relative z-10 font-display text-xl leading-[1.25] sm:text-3xl land:text-2xl transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-x-2 ${v.overlap ? "cols:-mt-8 cols:mb-1" : "cols:mt-5"}`}
    >
      <span
        style={{ background: `var(--c-${hl})`, color: `var(--c-${hl}-on)` }}
        className="box-decoration-clone px-2"
      >
        {e.title}
      </span>
    </h3>
  );
  return (
    // section ground stays cream; each box carries its own colour and swaps to another on hover
    <li
      style={
        {
          "--bg": `var(--c-${slot})`,
          "--fg": `var(--c-${slot}-on)`,
          "--bg-h": `var(--c-${hover})`,
          "--fg-h": `var(--c-${hover}-on)`,
        } as React.CSSProperties
      }
      /* past events: no hover at all (no `group`, so the inner group-hover motion stays off too), just faded */
      className={`relative min-w-0 overflow-hidden border-b-2 border-ink bg-(--bg) px-(--gutter) py-6 text-(--fg) cols:border-l-2 cols:p-8 cols:max-lg:first:border-l-0 ${rowStart ? "lg:-ml-(--lane) lg:border-l-0! lg:pl-[calc(var(--lane)+2rem)]!" : ""} ${past ? "opacity-50 grayscale" : "group transition-[background-color,color] duration-300 hover:bg-(--bg-h) hover:text-(--fg-h)"}`}
    >
      {past && (
        <span
          className={`absolute ${flip ? "right-3" : "left-3"} top-4 z-20 cols:left-auto cols:right-4 rotate-6 bg-ink px-2.5 py-1.5 font-mono text-xs text-white`}
        >
          <ScrambleText text="geçti" trigger="inView" />
        </span>
      )}
      {/* rows: photo and text side by side, alternating; `cols`: photo on top */}
      <div
        className={`grid h-full items-center gap-x-5 font-mono text-xs sm:gap-x-10 sm:text-sm cols:flex cols:flex-col cols:items-stretch ${flip ? "grid-cols-[minmax(0,1fr)_32%] sm:grid-cols-[minmax(0,1fr)_min(26%,13rem)]" : "grid-cols-[32%_minmax(0,1fr)] sm:grid-cols-[min(26%,13rem)_minmax(0,1fr)]"}`}
      >
        <div
          className={`relative aspect-square w-full overflow-hidden border-4 border-white shadow-[0_6px_0_rgb(0_0_0/0.18)] transition-[translate,scale,box-shadow] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-2 group-hover:scale-[1.04] group-hover:shadow-[0_12px_0_rgb(0_0_0/0.18)] ${v.shape} ${v.mask} ${flip ? "order-last cols:order-none" : ""}`}
        >
          <Image
            src={e.image || FALLBACK[index % FALLBACK.length]}
            alt={e.title}
            fill
            sizes="(min-width:1024px) 22vw, 70vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start">
          {title}
          <p className="mt-3 font-bold">
            <ScrambleText text={when} trigger="inView" />
          </p>
          <div className="transition-transform delay-75 duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-x-1">
            <p className="mt-1">{e.location}</p>
            <p className="mt-2 max-w-prose">{e.description}</p>
          </div>
          {!past && (
            <Button
              label="Katıl"
              href={e.instagramUrl}
              variant="soft"
              pastel={hl}
              className="mt-4 self-start cols:mt-6"
            />
          )}
        </div>
      </div>
    </li>
  );
}
