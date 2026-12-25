import type { ComponentType } from "react";
import { Logo } from "@/components/layout/Logo";
import { CatPaw } from "@/components/stickers/CatPaw";
import { HandbuiltBadge } from "@/components/stickers/HandbuiltBadge";
import { PixelHeart } from "@/components/stickers/PixelHeart";
import { Burst } from "@/components/stickers/Burst";
import { Scatter } from "@/components/stickers/Scatter";
import { Smiley } from "@/components/stickers/Smiley";
import { Star } from "@/components/stickers/Star";
import { CatCutout, PersonCutout } from "@/components/ui/Cutout";
import type { SiteContent } from "@/lib/api/types";
import { pickSlots } from "@/lib/theme/slots";
import { NoteCard } from "./NoteCard";
import { Parallax } from "./Parallax";
import { Postcard } from "./Postcard";

/** [left %, top %, width %] of the collage stage: phone, tablet / sideways phone, lg+. Stage heights differ per breakpoint. */
type Box = readonly [number, number, number];
type Piece = { id: string; m: Box; t: Box; d: Box; speed: number; spin: number; z: number };

const PIECES: Piece[] = [
  { id: "note0", m: [3, 8, 54], t: [41, 6, 26], d: [36, 15, 20], speed: 0.12, spin: -3, z: 40 },
  { id: "ata", m: [1, 15, 47], t: [8, 13, 34], d: [13, 24, 28], speed: -0.1, spin: 1, z: 20 },
  { id: "ekin", m: [51, 32, 47], t: [54, 30, 34], d: [56, 41, 28], speed: 0.15, spin: -1.5, z: 20 },
  { id: "edi", m: [4, 47, 21], t: [7, 46, 14], d: [11, 58, 11], speed: 0.2, spin: 3, z: 30 },
  { id: "note1", m: [41, 55, 57], t: [71, 57, 26], d: [76, 38, 20], speed: -0.08, spin: 3, z: 40 },
  { id: "budu", m: [38, 69, 17], t: [52, 66, 12], d: [44, 69, 9], speed: 0.18, spin: -3, z: 30 },
  { id: "minike", m: [78, 78, 19], t: [77, 80, 14], d: [84, 80, 11], speed: -0.15, spin: 2, z: 30 },
  // shared note: under Ata and Ekin
  { id: "note2", m: [10, 86, 58], t: [21, 75, 31], d: [39, 80, 22], speed: 0.06, spin: -2, z: 40 },
  // atelier postcards: top right, and left under the cat
  { id: "card0", m: [57, 13, 40], t: [69, 6, 26], d: [66, 7, 21], speed: 0.1, spin: 2, z: 25 },
  { id: "card1", m: [2, 59, 38], t: [23, 50, 24], d: [3, 74, 20], speed: -0.12, spin: -2, z: 25 },
];

/** Atelier photos: set `src` (e.g. "/about/atolye-1.jpg" in public/) when they arrive. */
const ATELIER: { src?: string; alt: string; caption: string; tilt: number }[] = [
  { alt: "Atölyeden bir kare", caption: "[atölyeden selamlar]", tilt: 4 },
  { alt: "Atölyede çalışırken", caption: "[çamur, fırın, kahve]", tilt: -5 },
];
const NOTE_STICKERS: ComponentType<{
  size?: number;
  angle?: number;
  className?: string;
  color?: string;
}>[] = [Star, Burst, PixelHeart];

function Slot({ p, children }: { p: Piece; children: React.ReactNode }) {
  const style = {
    "--ml": `${p.m[0]}%`,
    "--mt": `${p.m[1]}%`,
    "--mw": `${p.m[2]}%`,
    "--tl": `${p.t[0]}%`,
    "--tt": `${p.t[1]}%`,
    "--tw": `${p.t[2]}%`,
    "--dl": `${p.d[0]}%`,
    "--dt": `${p.d[1]}%`,
    "--dw": `${p.d[2]}%`,
    zIndex: p.z,
  } as React.CSSProperties;
  return (
    <div
      data-speed={p.speed}
      data-spin={p.spin}
      style={style}
      className="absolute left-(--ml) top-(--mt) w-(--mw) sm:left-(--tl) sm:top-(--tt) sm:w-(--tw) lg:left-(--dl) lg:top-(--dt) lg:w-(--dw)"
    >
      {children}
    </div>
  );
}

const tag =
  "absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 font-mono text-xs sm:text-sm";

export function About({ notes }: { notes: SiteContent["aboutNotes"] }) {
  const piece = (id: string) => PIECES.find((p) => p.id === id)!;
  const [s0, s1, s2, s3, s4] = pickSlots(5, { start: 2, step: 5 });
  return (
    <section
      id="hakkimizda"
      data-section="hakkimizda"
      data-surface-on="#fff"
      className="relative h-[max(170svh,350vw)] overflow-x-clip bg-brand text-white sm:h-[max(130svh,165vw)] lg:h-[max(200svh,115vw)]"
    >
      <Parallax>
        <div className="pointer-events-none sticky top-0 z-0 flex h-dvh flex-col items-center justify-center gap-4">
          <h2 className="sr-only">hakkımızda</h2>
          <Logo aria-hidden className="h-auto w-[88vw] text-white" />
        </div>
        <div className="pointer-events-none absolute inset-0 z-10">
          <Slot p={piece("ata")}>
            <PersonCutout who="ata" color={`var(--c-${s0})`} />
            <span
              style={{ background: `var(--c-${s2})`, color: `var(--c-${s2}-on)` }}
              className={tag}
            >
              Ata
            </span>
          </Slot>
          <Slot p={piece("ekin")}>
            <PersonCutout who="ekin" color={`var(--c-${s1})`} />
            <span
              style={{ background: `var(--c-${s3})`, color: `var(--c-${s3}-on)` }}
              className={tag}
            >
              Ekin
            </span>
          </Slot>
          <Slot p={piece("edi")}>
            <CatCutout cat="edi" />
          </Slot>
          <Slot p={piece("budu")}>
            <CatCutout cat="budu" />
          </Slot>
          <Slot p={piece("minike")}>
            <CatCutout cat="minike" />
          </Slot>
          {ATELIER.map((c, i) => (
            <Slot key={c.caption} p={piece(`card${i}`)}>
              <Postcard {...c} slot={[s4, s3][i]} />
            </Slot>
          ))}
          {notes.slice(0, 3).map((n, i) => (
            <Slot key={n.who} p={piece(`note${i}`)}>
              <NoteCard
                who={n.who}
                text={n.text}
                index={i}
                slot={[s2, s3, s4][i]}
                sticker={NOTE_STICKERS[i]}
              />
            </Slot>
          ))}
          <Scatter
            pinned
            spots={[
              {
                s: HandbuiltBadge,
                at: "bottom-[1%] left-[4%] lg:bottom-[2%] lg:left-auto lg:right-[3%]",
                size: 84,
                angle: 6,
              },
              {
                s: PixelHeart,
                at: "left-[44%] top-[2%] sm:left-[28%] lg:left-[44%] lg:top-[2%]",
                size: 64,
                angle: 11,
              },
              {
                s: CatPaw,
                at: "right-[2%] top-[24%] lg:right-[1%] lg:top-[24%]",
                size: 64,
                angle: 1,
                desktop: true,
              },
              {
                s: Smiley,
                at: "bottom-[1%] left-[30%]",
                size: 64,
                angle: 13,
                desktop: true,
              },
            ]}
          />
        </div>
      </Parallax>
    </section>
  );
}
