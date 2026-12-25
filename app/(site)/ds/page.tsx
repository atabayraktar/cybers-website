import type { Metadata } from "next";
import { Logo } from "@/components/layout/Logo";
import { Brush } from "@/components/stickers/Brush";
import { Burst } from "@/components/stickers/Burst";
import { Budu } from "@/components/stickers/Budu";
import { CatPaw } from "@/components/stickers/CatPaw";
import { CeramicExe } from "@/components/stickers/CeramicExe";
import { CrumpledCup } from "@/components/stickers/CrumpledCup";
import { Edi } from "@/components/stickers/Edi";
import { HandbuiltBadge } from "@/components/stickers/HandbuiltBadge";
import { Minike } from "@/components/stickers/Minike";
import { PixelHeart } from "@/components/stickers/PixelHeart";
import { PotteryWheel } from "@/components/stickers/PotteryWheel";
import { Slug } from "@/components/stickers/Slug";
import { Smiley } from "@/components/stickers/Smiley";
import { Star } from "@/components/stickers/Star";
import { Button } from "@/components/ui/Button";
import { ModalDemo } from "@/components/ui/ModalDemo";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { contrastRatio } from "@/lib/theme/contrast";
import { BRAND_BLUE, PAGE_BG, PASTELS } from "@/lib/theme/palette";

export const metadata: Metadata = {
  title: "Tasarım sistemi",
  robots: { index: false, follow: false },
};

const stickers = [
  Star,
  Burst,
  Smiley,
  PixelHeart,
  CatPaw,
  Edi,
  Budu,
  Minike,
  CrumpledCup,
  PotteryWheel,
  Brush,
  CeramicExe,
  HandbuiltBadge,
  Slug,
];
const h2 = "mb-4 font-mono text-xs tracking-[0.02em]";

export default function Ds() {
  return (
    <div className="lane-pad space-y-14 py-12">
      <h1 className="font-display text-[clamp(2.5rem,7vw,6rem)] leading-none">
        <ScrambleText text="tasarım sistemi" />
      </h1>

      <section>
        <h2 className={h2}>Palet ve kontrast</h2>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3">
          {PASTELS.map((p, i) => (
            <li
              key={p.name}
              className="rounded-(--r) border-2 border-ink p-3 font-mono text-xs"
              style={{ background: `var(--c-${i})`, color: `var(--c-${i}-on)` }}
            >
              <b className="font-bold">{p.name}</b>
              <br />
              {p.bg} / {p.on}
              <br />
              {contrastRatio(p.bg, p.on).toFixed(1)}:1
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className={h2}>Tipografi</h2>
        <p className="font-display text-5xl">Fraunces şığİçöü ŞĞİ</p>
        <p className="mt-3 text-xl">Geist: Çok güzel bir öğle sonrası, ığdır şehri. ŞĞÜÖÇİ</p>
        <p className="mt-3 font-mono text-xl">Geist Mono: 1.250 TL — şığİçöü — ceramic.exe</p>
      </section>

      <section className="flex flex-wrap items-center gap-3">
        <h2 className={`${h2} w-full`}>Butonlar</h2>
        <Button label="Sepete ekle" />
        <Button label="Tümünü gör" variant="soft" pastel={4} />
        <Button label="Vazgeç" variant="ghost" pastel={9} />
        <Button label="Tükendi" disabled />
        <ModalDemo />
      </section>

      <section>
        <h2 className={h2}>Logo</h2>
        <div className="flex flex-wrap gap-4">
          {[
            ["#fff", "#000"],
            [BRAND_BLUE, "#fff"],
            ["var(--c-4)", "var(--c-4-on)"],
            [PAGE_BG, "#111"],
          ].map(([bg, on]) => (
            <div key={bg} className="rounded-(--r) p-6" style={{ background: bg, color: on }}>
              <Logo className="h-auto w-48" />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className={h2}>Stickerlar</h2>
        <div className="flex flex-wrap gap-8 p-4">
          {stickers.map((S, i) => (
            <S key={i} angle={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
