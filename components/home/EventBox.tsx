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
  /** Image mask + placement. */
  mask: string;
  /** Title overlaps the image instead of sitting under it. */
  overlap?: boolean;
};
const VARIANTS: Variant[] = [
  { mask: "ml-auto aspect-square w-[min(62%,15rem)] rounded-full" },
  { mask: "mr-auto aspect-[4/3] w-[78%] rotate-[4deg] rounded-(--r)", overlap: true },
  { mask: "ml-auto h-60 w-40 rounded-[50%]" },
  { mask: "mr-auto aspect-square w-[min(70%,16rem)] rounded-[62%_38%_55%_45%/48%_58%_42%_52%]" },
  { mask: "ml-auto aspect-[5/4] w-[86%] -rotate-[3deg] rounded-(--r)", overlap: true },
  { mask: "mx-auto h-56 w-[70%] rounded-[50%]", overlap: true },
];

export function EventBox({
  event: e,
  index,
  slot,
  near,
  past,
  first,
}: {
  event: EventItem;
  index: number;
  slot: number;
  /** Neighbour box colours: the hover colour must not match them either. */
  near: number[];
  past: boolean;
  first: boolean;
}) {
  const v = VARIANTS[index % VARIANTS.length];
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
      className={`relative z-10 font-display text-3xl leading-[1.25] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-x-2 ${v.overlap ? "-mt-8 mb-1" : "mt-5"}`}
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
      className={`relative flex min-w-0 flex-1 overflow-hidden border-t-2 border-ink max-lg:w-full max-lg:shrink-0 max-lg:snap-start max-lg:snap-always max-lg:border-b-2 bg-(--bg) p-8 text-(--fg) lg:border-t-0 lg:border-l-2 lg:first:border-l-0 lg:min-w-[20rem] ${first ? "lg:pl-[calc(var(--lane)+2rem)]" : ""} ${past ? "opacity-50 grayscale" : "group transition-[background-color,color] duration-300 hover:bg-(--bg-h) hover:text-(--fg-h)"}`}
    >
      {past && (
        <span className="absolute right-4 top-4 z-20 rotate-6 bg-ink px-2.5 py-1.5 font-mono text-xs text-white">
          <ScrambleText text="geçti" trigger="inView" />
        </span>
      )}
      <div className="flex min-h-80 min-w-0 flex-1 flex-col font-mono text-sm">
        <div
          className={`relative overflow-hidden border-4 border-white shadow-[0_6px_0_rgb(0_0_0/0.18)] transition-[translate,scale,box-shadow] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-2 group-hover:scale-[1.04] group-hover:shadow-[0_12px_0_rgb(0_0_0/0.18)] ${v.mask}`}
        >
          <Image
            src={e.image ?? FALLBACK[index % FALLBACK.length]}
            alt={e.title}
            fill
            sizes="(min-width:1024px) 22vw, 70vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
        </div>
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
            className="mt-6 self-start"
          />
        )}
      </div>
    </li>
  );
}
