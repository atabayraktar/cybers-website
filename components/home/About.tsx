import { Logo } from "@/components/layout/Logo";
import { CatPaw } from "@/components/stickers/CatPaw";
import { HandbuiltBadge } from "@/components/stickers/HandbuiltBadge";
import { PixelHeart } from "@/components/stickers/PixelHeart";
import { Scatter } from "@/components/stickers/Scatter";
import { Smiley } from "@/components/stickers/Smiley";
import { Cutout } from "@/components/ui/Cutout";
import type { SiteContent } from "@/lib/api/types";
import { pickSlots } from "@/lib/theme/slots";
import { NoteCard } from "./NoteCard";
import { Parallax } from "./Parallax";
import { Postcard } from "./Postcard";

/** [left %, top %, width %] of the collage stage: phone, tablet / sideways phone, lg+. Stage heights differ per breakpoint. */
type Box = readonly [number, number, number];
type Piece = { id: string; m: Box; t: Box; d: Box; speed: number; spin: number; z: number };

const PIECES: Piece[] = [
  { id: "ata", m: [1, 10, 47], t: [8, 13, 34], d: [13, 20, 28], speed: -0.1, spin: 1, z: 20 },
  { id: "ekin", m: [51, 27, 47], t: [54, 30, 34], d: [56, 36, 28], speed: 0.15, spin: -1.5, z: 20 },
  // the three cats cover the same area; Edi lies down, so the box is wider
  { id: "edi", m: [3, 42, 32], t: [1, 41, 22], d: [7, 57, 18], speed: 0.1, spin: 3, z: 30 },
  // side by side, same speed so they stay a pair
  { id: "budu", m: [46, 53, 23], t: [58, 61, 16], d: [68, 72, 13], speed: 0.1, spin: -3, z: 30 },
  {
    id: "minike",
    m: [73, 53.5, 23],
    t: [77, 61.5, 16],
    d: [83, 72.5, 13],
    speed: 0.1,
    spin: 2,
    z: 30,
  },
  // about the atelier: under everyone, with room below for a longer text
  { id: "about", m: [8, 68, 84], t: [8, 71, 46], d: [32, 70, 30], speed: 0.06, spin: -2, z: 40 },
  // atelier postcards: top right, and left under the cat
  { id: "card0", m: [57, 11, 40], t: [69, 6, 26], d: [66, 7, 21], speed: 0.1, spin: 2, z: 25 },
  { id: "card1", m: [2, 51, 38], t: [23, 51, 24], d: [3, 73, 20], speed: -0.12, spin: -2, z: 25 },
];

/** Rotation of the two atelier postcards. */
const CARD_TILTS = [4, -5];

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

function NameTag({ slot, children }: { slot: number; children: string }) {
  return (
    <span
      style={{ background: `var(--c-${slot})`, color: `var(--c-${slot}-on)` }}
      className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 font-mono text-xs sm:text-sm"
    >
      {children}
    </span>
  );
}

export function About({
  about,
  postcards,
}: {
  about: SiteContent["about"];
  postcards: SiteContent["postcards"];
}) {
  const piece = (id: string) => PIECES.find((p) => p.id === id)!;
  const [s0, s1, s2, s3, s4] = pickSlots(5, { start: 2, step: 5 });
  return (
    <section
      id="hakkimizda"
      data-section="hakkimizda"
      data-surface-on="#fff"
      className="relative h-[max(160svh,320vw)] overflow-x-clip bg-brand text-white sm:h-[max(125svh,160vw)] lg:h-[max(200svh,115vw)]"
    >
      <Parallax>
        <div className="pointer-events-none sticky top-0 z-0 flex h-dvh flex-col items-center justify-center gap-4">
          <h2 className="sr-only">hakkımızda</h2>
          <Logo aria-hidden className="h-auto w-[88vw] text-white" />
        </div>
        <div className="pointer-events-none absolute inset-0 z-10">
          <Slot p={piece("ata")}>
            <Cutout who="ata" />
            <NameTag slot={s2}>Ata</NameTag>
          </Slot>
          <Slot p={piece("ekin")}>
            <Cutout who="ekin" />
            <NameTag slot={s3}>Ekin</NameTag>
          </Slot>
          <Slot p={piece("edi")}>
            <Cutout who="edi" />
            <NameTag slot={s0}>Edi</NameTag>
          </Slot>
          <Slot p={piece("budu")}>
            <Cutout who="budu" />
            <NameTag slot={s1}>Büdü</NameTag>
          </Slot>
          <Slot p={piece("minike")}>
            <Cutout who="minike" />
            <NameTag slot={s4}>Minike</NameTag>
          </Slot>
          {postcards.slice(0, 2).map((c, i) => (
            <Slot key={i} p={piece(`card${i}`)}>
              <Postcard {...c} tilt={CARD_TILTS[i]} slot={[s4, s3][i]} />
            </Slot>
          ))}
          {about.text && (
            <Slot p={piece("about")}>
              <NoteCard title={about.title} text={about.text} slot={s2} />
            </Slot>
          )}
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
