import { ScrambleText } from "@/components/ui/ScrambleText";
import { Button } from "@/components/ui/Button";
import type { EventItem } from "@/lib/api/types";
import { PhotoStack } from "./PhotoStack";
import { CREAM_SLOT as CREAM, hoverSlot, pickSlot } from "@/lib/theme/slots";

/** Where the photo pile sits in the column layout (`cols`), and how wide it is. */
const PILES = [
  "cols:ml-auto cols:mr-[6%] cols:w-[min(62%,16rem)]",
  "cols:mr-auto cols:ml-[6%] cols:w-[min(68%,17.5rem)]",
  "cols:mx-auto cols:w-[min(60%,15.5rem)]",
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
      className={`relative z-10 font-display text-xl leading-[1.25] sm:text-3xl land:text-2xl transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-x-2 cols:mt-4`}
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
      className={`group relative min-w-0 overflow-hidden border-b-2 border-ink bg-(--bg) px-(--gutter) py-6 text-(--fg) cols:border-l-2 cols:p-8 cols:max-lg:first:border-l-0 ${rowStart ? "lg:-ml-(--lane) lg:border-l-0! lg:pl-[calc(var(--lane)+2rem)]!" : ""} transition-[background-color,color] duration-300 hover:bg-(--bg-h) hover:text-(--fg-h)`}
    >
      {!past && (
        <span
          className={`absolute ${flip ? "right-3" : "left-3"} top-4 z-20 cols:left-auto cols:right-4 rotate-6 bg-ink px-2.5 py-1.5 font-mono text-xs text-white`}
        >
          <ScrambleText text="yakında" trigger="inView" />
        </span>
      )}
      {/* rows: photo and text side by side, alternating; `cols`: photo on top */}
      <div
        className={`grid h-full items-center gap-x-5 font-mono text-xs sm:gap-x-10 sm:text-sm cols:flex cols:flex-col cols:items-stretch ${flip ? "grid-cols-[minmax(0,1fr)_38%] sm:grid-cols-[minmax(0,1fr)_min(26%,13rem)]" : "grid-cols-[38%_minmax(0,1fr)] sm:grid-cols-[min(26%,13rem)_minmax(0,1fr)]"}`}
      >
        <PhotoStack
          images={e.images}
          title={e.title}
          className={`w-full px-[6%] pt-2 cols:px-0 ${PILES[index % PILES.length]} ${flip ? "order-last cols:order-none" : ""}`}
        />
        <div className="flex min-w-0 flex-1 flex-col items-start">
          {title}
          <p className="mt-3 font-bold">
            <ScrambleText text={when} trigger="inView" />
          </p>
          <div className="transition-transform delay-75 duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-x-1">
            {e.location && <p className="mt-1">{e.location}</p>}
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
