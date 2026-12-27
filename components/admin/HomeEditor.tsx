"use client";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { moveItem } from "@/lib/admin/array";
import type { SiteData } from "@/lib/api/types";
import { useAdmin } from "@/lib/store/admin";
import { PhotoAdder } from "./PhotoAdder";
import { Area, Box, IconButton, pastel, RowTools, Toggle } from "./ui";

const patch = (p: Partial<SiteData>) => useAdmin.getState().patchSite(p);
const swap = <T,>(list: T[], i: number, v: Partial<T>) =>
  list.map((x, k) => (k === i ? { ...x, ...v } : x));

export function HomeEditor() {
  const site = useAdmin((s) => s.draft!.site);
  return (
    <div className="grid items-start gap-6 2xl:grid-cols-2">
      <InfoBar items={site.infoBar} />
      <Showcase ids={site.showcaseIds} />
      <About about={site.about} />
      <Postcards cards={site.postcards} />
      <Hero images={site.heroImages} />
      <Texts texts={site.texts} />
    </div>
  );
}

function InfoBar({ items }: { items: SiteData["infoBar"] }) {
  return (
    <Box title="bilgi çubuğu" hint="en üstte kayan yazılar" color={pastel(1)}>
      <ul className="flex flex-col gap-3">
        {items.map((it, i) => (
          <li key={it.id} className="flex flex-wrap items-end gap-3">
            <Toggle
              hideLabel
              on={it.on}
              label={`Göster: ${it.text}`}
              onChange={(on) => patch({ infoBar: swap(items, i, { on }) })}
            />
            <Field
              className={`min-w-48 flex-1 transition-opacity ${it.on ? "" : "opacity-40"}`}
              label={`yazı`}
              value={it.text}
              onChange={(e) => patch({ infoBar: swap(items, i, { text: e.target.value }) })}
            />
            <RowTools
              i={i}
              count={items.length}
              name={it.text}
              onMove={(d) => patch({ infoBar: moveItem(items, i, d) })}
              onRemove={() => patch({ infoBar: items.filter((_, k) => k !== i) })}
            />
          </li>
        ))}
      </ul>
      <Button
        type="button"
        label="yazı ekle"
        className="self-start"
        onClick={() =>
          patch({ infoBar: [...items, { id: `i${Date.now().toString(36)}`, text: "", on: true }] })
        }
      />
    </Box>
  );
}

function Showcase({ ids }: { ids: string[] }) {
  const products = useAdmin((s) => s.draft!.products);
  const [q, setQ] = useState("");
  const term = q.trim().toLocaleLowerCase("tr");
  const hits = products
    .filter(
      (p) =>
        p.published &&
        p.stock > 0 &&
        !ids.includes(p.id) &&
        p.name.toLocaleLowerCase("tr").includes(term),
    )
    .slice(0, 8);
  return (
    <Box title="vitrin" hint="ana sayfadaki 4 ürün" color={pastel(4)}>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ids.map((id, i) => {
          const p = products.find((x) => x.id === id);
          return (
            <li key={id} className="flex flex-col gap-2">
              <Thumb
                src={p?.images[0]?.src}
                transparent={p?.images[0]?.transparent}
                color={pastel(i)}
              />
              <span className="line-clamp-2 min-h-[2lh] text-sm leading-snug">
                {p?.name ?? "silinmiş ürün"}
              </span>
              <span className="mt-auto flex gap-1">
                <IconButton
                  small
                  icon="left"
                  label="Sola al"
                  disabled={i === 0}
                  onClick={() => patch({ showcaseIds: moveItem(ids, i, -1) })}
                />
                <IconButton
                  small
                  icon="right"
                  label="Sağa al"
                  disabled={i === ids.length - 1}
                  onClick={() => patch({ showcaseIds: moveItem(ids, i, 1) })}
                />
                <IconButton
                  small
                  danger
                  icon="trash"
                  label="Vitrinden çıkar"
                  onClick={() => patch({ showcaseIds: ids.filter((x) => x !== id) })}
                />
              </span>
            </li>
          );
        })}
      </ul>
      {ids.length >= 4 ? (
        <p className="font-mono text-xs">değiştirmek için önce birini çıkar.</p>
      ) : (
        <>
          <Field label="ürün ara ve ekle" value={q} onChange={(e) => setQ(e.target.value)} />
          <ul className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {hits.map((p, i) => (
              <li key={p.id}>
                <button
                  type="button"
                  title={p.name}
                  aria-label={`Vitrine ekle: ${p.name}`}
                  className="w-full outline-2 outline-transparent transition-[outline-color] hover:outline-ink"
                  onClick={() => patch({ showcaseIds: [...ids, p.id] })}
                >
                  <Thumb
                    src={p.images[0]?.src}
                    transparent={p.images[0]?.transparent}
                    color={pastel(i + 2)}
                  />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Box>
  );
}

function Thumb({
  src,
  transparent,
  color,
}: {
  src?: string;
  transparent?: boolean;
  color: string;
}) {
  return (
    <span className="relative block aspect-square w-full" style={{ background: color }}>
      {src && (
        <Image
          src={src}
          alt=""
          fill
          unoptimized
          sizes="10rem"
          className={transparent ? "object-contain p-[10%]" : "object-cover"}
        />
      )}
    </span>
  );
}

function About({ about }: { about: SiteData["about"] }) {
  const set = (v: Partial<SiteData["about"]>) => patch({ about: { ...about, ...v } });
  return (
    <Box title="atölye hakkında" hint="hakkımızda bölümündeki defter kâğıdı" color={pastel(2)}>
      <Field label="başlık" value={about.title} onChange={(e) => set({ title: e.target.value })} />
      <Area label="yazı" value={about.text} onChange={(e) => set({ text: e.target.value })} />
    </Box>
  );
}

function Postcards({ cards }: { cards: SiteData["postcards"] }) {
  return (
    <Box title="atölye kartları" hint="hakkımızda bölümündeki iki kartpostal" color={pastel(3)}>
      <div className="grid gap-6 sm:grid-cols-2">
        {cards.map((c, i) => (
          <div key={i} className="flex flex-col gap-3">
            {c.src && (
              <div className="relative">
                <Image
                  src={c.src}
                  alt={c.alt}
                  unoptimized
                  width={400}
                  height={300}
                  className="aspect-[4/3] w-full border-2 border-ink object-cover"
                />
                <span className="absolute right-2 top-2">
                  <IconButton
                    small
                    danger
                    icon="trash"
                    label="Fotoğrafı kaldır"
                    onClick={() => patch({ postcards: swap(cards, i, { src: "" }) })}
                  />
                </span>
              </div>
            )}
            {!c.src && (
              <PhotoAdder
                name="atolye"
                onDone={({ src }) => patch({ postcards: swap(cards, i, { src }) })}
              />
            )}
            <Field
              label="kart yazısı"
              value={c.caption}
              onChange={(e) => patch({ postcards: swap(cards, i, { caption: e.target.value }) })}
            />
          </div>
        ))}
      </div>
    </Box>
  );
}

function Hero({ images }: { images: SiteData["heroImages"] }) {
  const instagram = useAdmin((s) => s.instagram);
  const rest = instagram.filter((src) => !images.some((x) => x.src === src));
  return (
    <Box title="girişteki fotoğraflar" hint="fareyi takip eden görseller" color={pastel(0)}>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2">
        {images.map((im, i) => (
          <li key={im.src} className="flex flex-col gap-1">
            <Image
              src={im.src}
              alt={im.alt}
              unoptimized
              width={160}
              height={200}
              className="aspect-4/5 w-full border-2 border-ink object-cover"
            />
            <span className="flex gap-1">
              <IconButton
                small
                icon="left"
                label="Öne al"
                disabled={i === 0}
                onClick={() => patch({ heroImages: moveItem(images, i, -1) })}
              />
              <IconButton
                small
                danger
                icon="trash"
                label="Kaldır"
                disabled={images.length <= 1}
                onClick={() => patch({ heroImages: images.filter((_, k) => k !== i) })}
              />
            </span>
          </li>
        ))}
      </ul>
      <PhotoAdder
        name="giris"
        onDone={({ src }) => patch({ heroImages: [...images, { src, alt: "Seramik ürün" }] })}
      />
      {rest.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="font-mono text-xs">ya da instagram fotoğraflarından ekle:</p>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(4rem,1fr))] gap-2">
            {rest.map((src) => (
              <li key={src}>
                <button
                  type="button"
                  aria-label="Fotoğrafı ekle"
                  className="block w-full outline-2 outline-transparent transition-[outline-color] hover:outline-ink"
                  onClick={() => patch({ heroImages: [...images, { src, alt: "Seramik ürün" }] })}
                >
                  <Image
                    src={src}
                    alt=""
                    unoptimized
                    width={80}
                    height={80}
                    className="aspect-square w-full object-cover"
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Box>
  );
}

function Texts({ texts }: { texts: SiteData["texts"] }) {
  const set = (v: Partial<SiteData["texts"]>) => patch({ texts: { ...texts, ...v } });
  return (
    <Box title="diğer yazılar" color={pastel(6)}>
      <Area
        label="bakım notu (bütün ürün sayfalarının altında)"
        value={texts.care}
        onChange={(e) => set({ care: e.target.value })}
      />
      <Field
        label="sayfa altı yazısı"
        value={texts.footer}
        onChange={(e) => set({ footer: e.target.value })}
      />
      <Field
        label="etkinlik yokken görünen yazı"
        value={texts.noEvents}
        onChange={(e) => set({ noEvents: e.target.value })}
      />
    </Box>
  );
}
