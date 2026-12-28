import type { Metadata } from "next";
import { Logo } from "@/components/layout/Logo";
import { Sticker, STICKERS } from "@/components/stickers/Sticker";
import { Button } from "@/components/ui/Button";
import { ModalDemo } from "@/components/ui/ModalDemo";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { contrastRatio } from "@/lib/theme/contrast";
import { BRAND_BLUE, PAGE_BG, PASTELS, SURFACES } from "@/lib/theme/palette";

export const metadata: Metadata = {
  title: "Tasarım sistemi",
  robots: { index: false, follow: false },
};

const h2 = "mb-4 font-mono text-xs tracking-[0.02em]";

export default function Ds() {
  return (
    <div className="lane-pad space-y-14 py-12">
      <h1 className="font-display text-[clamp(2.5rem,7vw,6rem)] leading-none">
        <ScrambleText text="tasarım sistemi" />
      </h1>

      <section>
        <h2 className={h2}>Zeminler ve hero logo renkleri</h2>
        <ul className="mb-8 grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3">
          {SURFACES.map((p) => (
            <li
              key={p.bg}
              className="rounded-(--r) p-3 font-mono text-xs"
              style={{ background: p.bg, color: p.on }}
            >
              <Logo className="mb-3 h-auto w-full" style={{ color: p.logo }} />
              {p.bg} / {p.logo}
              <br />
              yazı {p.on}, {contrastRatio(p.bg, p.on).toFixed(1)}:1
            </li>
          ))}
        </ul>
        <h2 className={h2}>Ürün kartı paleti</h2>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3">
          {PASTELS.map((p) => (
            <li
              key={p.name}
              className="rounded-(--r) border-2 border-ink p-3 font-mono text-xs"
              style={{ background: p.bg, color: p.on }}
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
          {STICKERS.map((name, i) => (
            <Sticker key={name} name={name} angle={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
