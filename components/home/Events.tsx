import { Burst } from "@/components/stickers/Burst";
import { CatPaw } from "@/components/stickers/CatPaw";
import { CrumpledCup } from "@/components/stickers/CrumpledCup";
import { PotteryWheel } from "@/components/stickers/PotteryWheel";
import { Scatter } from "@/components/stickers/Scatter";
import { Smiley } from "@/components/stickers/Smiley";
import { Star } from "@/components/stickers/Star";
import { ScrambleText } from "@/components/ui/ScrambleText";
import type { EventItem } from "@/lib/api/types";
import { isPast, sortEvents } from "@/lib/events/sort";
import { CREAM_SLOT, pickSlots, SLOT } from "@/lib/theme/slots";
import { EventBox } from "./EventBox";

export function Events({ events }: { events: EventItem[] }) {
  const list = sortEvents(events);
  /* Each box gets its own colour; neighbours differ and none is the cream pastel, too close to the section ground. */
  const slots = pickSlots(list.length, {
    start: 6,
    step: 5,
    avoid: [SLOT.events, SLOT.contact, SLOT.footer, CREAM_SLOT],
  });
  /* Fixed column count on desktop, so we know which boxes start a row. */
  const cols = Math.min(list.length, 4);
  return (
    <section
      id="etkinlikler"
      data-section="etkinlikler"
      data-surface-on="var(--c-events-on)"
      className="relative overflow-hidden bg-events text-events-on"
    >
      <Scatter
        surface={SLOT.events}
        spots={[
          { s: Star, at: "right-[16%] top-6", size: 96, angle: 5 },
          { s: Burst, at: "right-[30%] top-16", size: 64, angle: 9, desktop: true },
        ]}
      />
      <h2 className="lane-pad relative z-10 py-14 land:py-8 font-display text-[clamp(2.5rem,8vw,7rem)] leading-none">
        <ScrambleText text="etkinlikler" trigger="inView" />
      </h2>
      {list.length === 0 ? (
        <div className="lane-pad relative flex min-h-96 flex-col items-center justify-center gap-4 pb-24 text-center">
          <Scatter
            surface={SLOT.events}
            spots={[
              { s: PotteryWheel, at: "left-[10%] top-[8%]", size: 120, angle: 4 },
              { s: Smiley, at: "right-[12%] top-[2%]", size: 96, angle: 10 },
              { s: CrumpledCup, at: "right-[26%] bottom-[8%]", size: 100, angle: 2 },
              { s: CatPaw, at: "left-[26%] bottom-[10%]", size: 80, angle: 13, desktop: true },
              { s: Star, at: "left-[3%] bottom-[24%]", size: 70, angle: 7 },
            ]}
          />
          <p className="relative z-10 font-display text-[clamp(1.75rem,4vw,3rem)] leading-tight">
            yakında yeni workshop&apos;lar 👀
          </p>
        </div>
      ) : (
        <ul
          style={{ "--cols": cols } as React.CSSProperties}
          className="relative z-10 grid border-t-2 border-ink cols:grid-cols-[repeat(auto-fit,minmax(17rem,1fr))] lg:grid-cols-[repeat(var(--cols),minmax(0,1fr))] lg:pl-(--lane)"
        >
          {list.map((e, i) => (
            <EventBox
              key={e.id}
              event={e}
              index={i}
              slot={slots[i]}
              near={[slots[i - 1], slots[i + 1]].filter((n) => n !== undefined)}
              rowStart={i % cols === 0}
              past={isPast(e)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
