import { Logo } from "@/components/layout/Logo";
import { Scatter } from "@/components/stickers/Scatter";
import { Cutout } from "@/components/ui/Cutout";
import type { SiteData } from "@/lib/api/types";
import { pickSlots } from "@/lib/theme/slots";
import { NoteCard } from "./NoteCard";
import { Parallax } from "./Parallax";
import { Postcard } from "./Postcard";

/** [left %, top %, width %] of the collage stage: phone, tablet / sideways phone, lg+. Stage heights differ per breakpoint. */
type Box = readonly [number, number, number];
type Piece = {
  id: string;
  m: Box;
  /** drift on phones: one value per row, so rows stay rows */ ms: number;
  t: Box;
  d: Box;
  speed: number;
  spin: number;
  z: number;
};

/* Phones, top to bottom: the postcards, Ekin and Ata, the cats, the note. */
const PIECES: Piece[] = [
  {
    id: "ata",
    m: [51, 18.4, 47],
    ms: 0.06,
    t: [8, 13, 34],
    d: [13, 20, 28],
    speed: -0.1,
    spin: 1,
    z: 20,
  },
  {
    id: "ekin",
    m: [2, 18.4, 47],
    ms: 0.06,
    t: [54, 30, 34],
    d: [56, 36, 28],
    speed: 0.15,
    spin: -1.5,
    z: 20,
  },
  // the three cats cover the same area; Edi lies down, so the box is wider
  {
    id: "minike",
    m: [71, 44.5, 23],
    ms: 0.05,
    t: [4, 40, 16],
    d: [9, 55, 13],
    speed: 0.1,
    spin: 2,
    z: 30,
  },
  // side by side on one line, same speed so they stay a pair
  {
    id: "edi",
    m: [4, 47.1, 32],
    ms: 0.05,
    t: [57, 65.4, 20],
    d: [64, 76.6, 18],
    speed: 0.1,
    spin: 3,
    z: 30,
  },
  {
    id: "budu",
    m: [43, 44.3, 23],
    ms: 0.05,
    t: [78, 61, 16],
    d: [83, 72.5, 13],
    speed: 0.1,
    spin: -3,
    z: 30,
  },
  // about the atelier: under everyone, with room below for a longer text
  {
    id: "about",
    m: [8, 58.3, 84],
    ms: 0.02,
    t: [4, 58, 52],
    d: [4, 70, 30],
    speed: 0.06,
    spin: -2,
    z: 40,
  },
  // atelier postcards: side by side at the top
  {
    id: "card0",
    m: [53, 3, 42],
    ms: 0.08,
    t: [70, 5, 26],
    d: [67, 7, 21],
    speed: 0.1,
    spin: 2,
    z: 25,
  },
  {
    id: "card1",
    m: [5, 3, 42],
    ms: 0.08,
    t: [43, 4, 25],
    d: [44, 6, 21],
    speed: 0.1,
    spin: -2,
    z: 25,
  },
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
      data-speed-phone={p.ms}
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
  about: SiteData["about"];
  postcards: SiteData["postcards"];
}) {
  const piece = (id: string) => PIECES.find((p) => p.id === id)!;
  const [s0, s1, s2, s3, s4] = pickSlots(5, { start: 2, step: 5 });
  return (
    <section
      id="hakkimizda"
      data-section="hakkimizda"
      data-surface-on="#fff"
      className="relative h-[calc(max(120svh,300vw,76rem)-5.5rem)] overflow-x-clip bg-brand text-white sm:h-[max(125svh,160vw,80rem)] lg:h-[max(200svh,115vw,82rem)]"
    >
      <Parallax>
        <div className="pointer-events-none sticky top-0 z-0 flex h-svh flex-col lg:h-dvh items-center justify-center gap-4">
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
                s: "handmade",
                at: "bottom-[1%] left-[4%] lg:bottom-[2%] lg:left-auto lg:right-[3%]",
                size: 110,
                angle: 6,
              },
              {
                s: "leaves",
                at: "left-[76%] top-[92%] sm:left-[28%] sm:top-[2%] lg:left-[36%] lg:top-[3%]",
                size: 64,
                angle: 11,
              },
              {
                s: "cool-cat",
                at: "right-[2%] top-[24%] lg:right-[1%] lg:top-[24%]",
                size: 64,
                angle: 1,
                desktop: true,
              },
              {
                s: "striped-vase",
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
