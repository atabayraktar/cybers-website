"use client";
import Link from "next/link";
import { Smiley } from "@/components/stickers/Smiley";
import type { AdminData } from "@/lib/admin/types";
import { useAdmin } from "@/lib/store/admin";
import { isPast } from "@/lib/events/sort";
import { Box, pastel } from "./ui";

const hole = (s: string) => /^\[.*\]$/.test(s.trim()) || s.includes("[placeholder]");

/** Texts still waiting for the owner: anything left in [brackets], plus showcase and event gaps. */
function todo({ site, events, products }: AdminData): { text: string; href: string }[] {
  const list: { text: string; href: string }[] = [];
  const add = (n: number, text: string, href: string) => n > 0 && list.push({ text, href });
  const holes = (v: string[]) => v.filter(hole).length;
  const bar = holes(site.infoBar.filter((i) => i.on).map((i) => i.text));
  add(bar, `bilgi çubuğunda ${bar} taslak yazı var`, "/admin/anasayfa");
  const notes = holes(site.notes.map((n) => n.text));
  add(notes, `hakkımızda notlarından ${notes} tanesi boş`, "/admin/anasayfa");
  const cards = site.postcards.filter((c) => !c.src || hole(c.caption)).length;
  add(cards, `${cards} atölye kartında fotoğraf ya da yazı eksik`, "/admin/anasayfa");
  const gone = site.showcaseIds.filter((id) => {
    const p = products.find((x) => x.id === id);
    return !p || !p.published || p.stock === 0;
  }).length;
  add(gone, `vitrinde satışta olmayan ${gone} ürün var`, "/admin/anasayfa");
  const ev = events.filter((e) => /\[.*\]/.test(e.title + e.location + e.description)).length;
  add(ev, `${ev} etkinlik hâlâ örnek yazılarla duruyor`, "/admin/etkinlikler");
  const legal = holes([...Object.values(site.seller), ...Object.values(site.delivery)]);
  add(legal, `satıcı ve kargo bilgilerinde ${legal} alan boş (yasal sayfalar)`, "/admin/ayarlar");
  const size = products.filter((p) => p.published && p.stock > 0 && !p.sizeText).length;
  add(size, `satıştaki ${size} ürünün ölçüsü yazmıyor`, "/admin/urunler");
  return list;
}

export function Dashboard() {
  const d = useAdmin((s) => s.draft!);
  const live = d.products.filter((p) => p.published);
  const tiles = [
    [live.filter((p) => p.stock > 0).length, "satışta", "/admin/urunler"],
    [live.filter((p) => p.stock === 0).length, "tükendi", "/admin/urunler"],
    [d.products.length - live.length, "gizli", "/admin/urunler"],
    [d.events.filter((e) => !isPast(e)).length, "yaklaşan etkinlik", "/admin/etkinlikler"],
  ] as const;
  const missing = todo(d);
  return (
    <div className="flex flex-col gap-6">
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {tiles.map(([n, label, href], i) => (
          <li key={label}>
            <Link
              href={href}
              style={{ "--a": pastel(i), "--b": pastel(i + 3) } as React.CSSProperties}
              className="flex h-full flex-col justify-between gap-6 bg-(--a) p-4 transition-colors duration-200 hover:bg-(--b) sm:p-5"
            >
              <span className="font-display text-[clamp(2.75rem,6vw,5rem)] leading-none tabular-nums">
                {n}
              </span>
              <span className="font-mono text-sm">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Box title="eksik kalanlar" color={pastel(5)}>
        {missing.length === 0 ? (
          <p className="flex items-center gap-4 font-mono text-sm">
            <Smiley size={56} angle={3} /> her şey tamam.
          </p>
        ) : (
          <ul className="-my-2 flex flex-col divide-y-2 divide-ink/10 font-mono text-sm">
            {missing.map((m) => (
              <li key={m.text}>
                <Link
                  href={m.href}
                  className="group flex min-h-12 items-center justify-between gap-4 py-2"
                >
                  {m.text}
                  <span className="shrink-0 bg-ink px-2.5 py-1.5 text-xs text-white transition-colors group-hover:bg-[#fff06b] group-hover:text-ink">
                    düzelt
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Box>
    </div>
  );
}
