"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { moveItem, slugify } from "@/lib/admin/array";
import type { Product } from "@/lib/api/types";
import { useAdmin } from "@/lib/store/admin";
import { PhotoAdder } from "./PhotoAdder";
import { Area, Chips, IconButton, Toggle } from "./ui";

/** Slides in from the right. Every edit goes straight to the draft; the save bar writes it. */
export function ProductDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const ref = useRef<HTMLElement>(null);
  // keeps the last product on screen while the drawer slides out
  const [shown, setShown] = useState(id);
  if (id && id !== shown) setShown(id);
  const product = useAdmin((s) => s.draft!.products.find((p) => p.id === shown));
  const open = !!id && !!product;

  useEffect(() => {
    if (!open) return;
    const from = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", key);
    return () => {
      removeEventListener("keydown", key);
      from?.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per opening
  }, [open]);

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-ink/30 transition-opacity duration-200 ${open ? "" : "pointer-events-none opacity-0"}`}
      />
      <aside
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-label={product?.name || "Yeni ürün"}
        inert={!open}
        className={`fixed inset-y-0 right-0 z-40 w-[min(30rem,100vw)] overflow-y-auto overscroll-contain border-l-2 border-ink bg-page outline-none transition-[translate,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "visible" : "invisible translate-x-full"}`}
      >
        {product && <Editor key={product.id} p={product} onClose={onClose} />}
      </aside>
    </>
  );
}

function Editor({ p, onClose }: { p: Product; onClose: () => void }) {
  const categories = useAdmin((s) => s.draft!.categories);
  const isNew = useAdmin((s) => !s.saved!.products.some((x) => x.id === p.id));
  const [cutting, setCutting] = useState<number | null>(null);
  const [sure, setSure] = useState(false);
  const set = (v: Partial<Product>) => useAdmin.getState().patchProduct(p.id, v);

  /** New products get their link from the name; a live link never changes by itself. */
  const rename = (name: string) => {
    if (!isNew) return set({ name });
    const base = slugify(name);
    const used = new Set(
      useAdmin
        .getState()
        .draft!.products.filter((x) => x.id !== p.id)
        .map((x) => x.slug),
    );
    let slug = base;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
    set({ name, slug });
  };
  const number = (v: string) => Math.max(0, Math.floor(Number(v) || 0));
  const alt = (k: number) => {
    const plain = p.name.replace(/"/g, "") || "ürün";
    return k === 0 ? `${plain}, el yapımı` : `${plain}, ${k + 1}. görsel`;
  };

  return (
    <div className="flex flex-col gap-6 p-5 pb-32 sm:p-6 sm:pb-32">
      <div className="flex items-center justify-between gap-3">
        <Toggle
          on={p.published}
          label={p.published ? "yayında" : "gizli"}
          onChange={(published) => set({ published })}
        />
        <IconButton icon="close" label="Kapat" onClick={onClose} />
      </div>

      <section aria-label="Fotoğraflar" className="flex flex-col gap-3">
        <ul className="grid grid-cols-3 gap-2">
          {p.images.map((im, i) => (
            <li key={im.src} className="flex flex-col gap-1">
              <span className="relative block aspect-4/5 border-2 border-ink bg-[#ffb3e6]">
                <Image
                  src={im.src}
                  alt={im.alt}
                  fill
                  unoptimized
                  sizes="9rem"
                  className={im.transparent ? "object-contain p-[8%]" : "object-cover"}
                />
                {i === 0 && (
                  <span className="absolute bottom-1 left-1 bg-ink px-1.5 py-0.5 font-mono text-[10px] text-white">
                    kapak
                  </span>
                )}
              </span>
              <span className="flex gap-1">
                <IconButton
                  small
                  icon="left"
                  label="Öne al"
                  disabled={i === 0}
                  onClick={() => set({ images: moveItem(p.images, i, -1) })}
                />
                {!im.transparent && (
                  <IconButton
                    small
                    icon="scissors"
                    label="Arka planı sil"
                    onClick={() => setCutting(cutting === i ? null : i)}
                  />
                )}
                <IconButton
                  small
                  danger
                  icon="trash"
                  label="Fotoğrafı kaldır"
                  onClick={() => {
                    setCutting(null);
                    set({ images: p.images.filter((_, k) => k !== i) });
                  }}
                />
              </span>
            </li>
          ))}
        </ul>
        {cutting !== null && p.images[cutting] ? (
          <PhotoAdder
            key={p.images[cutting].src}
            cutting
            name={p.name}
            source={p.images[cutting].src}
            onCancel={() => setCutting(null)}
            onDone={(r) => {
              set({ images: p.images.map((x, k) => (k === cutting ? { ...x, ...r } : x)) });
              setCutting(null);
            }}
          />
        ) : (
          <PhotoAdder
            cutting
            name={p.name}
            onDone={(r) => set({ images: [...p.images, { ...r, alt: alt(p.images.length) }] })}
          />
        )}
      </section>

      <Field label="ürün adı" value={p.name} onChange={(e) => rename(e.target.value)} />
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="fiyat (TL)"
          inputMode="numeric"
          value={p.price}
          onChange={(e) => set({ price: number(e.target.value) })}
        />
        <Field
          label="stok (0 = tükendi)"
          inputMode="numeric"
          value={p.stock}
          onChange={(e) => set({ stock: number(e.target.value) })}
        />
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-mono text-xs">kategori</span>
        <Chips
          label="Kategori"
          value={p.categoryId}
          onChange={(categoryId) => set({ categoryId })}
          options={categories.map((c) => ({ id: c.id, label: c.name }))}
        />
      </div>
      <Field
        label="ölçü"
        placeholder="Yükseklik: 8 cm · Çap: 7.5 cm"
        value={p.sizeText}
        onChange={(e) => set({ sizeText: e.target.value })}
      />
      <Area
        label="açıklama (bakım notu her ürüne kendiliğinden eklenir)"
        value={p.description}
        onChange={(e) => set({ description: e.target.value })}
      />
      <Field
        label="bağlantı adı (site.com/shop/…)"
        value={p.slug}
        onChange={(e) => set({ slug: e.target.value })}
        onBlur={(e) => set({ slug: slugify(e.target.value) })}
      />

      <div className="flex flex-wrap items-center gap-2 border-t-2 border-ink pt-5">
        {sure ? (
          <>
            <p className="w-full font-mono text-sm">bu ürün listeden silinsin mi?</p>
            <Button
              type="button"
              label="evet, sil"
              onClick={() => {
                const { draft, patch, patchSite } = useAdmin.getState();
                onClose();
                patch({ products: draft!.products.filter((x) => x.id !== p.id) });
                if (draft!.site.showcaseIds.includes(p.id))
                  patchSite({ showcaseIds: draft!.site.showcaseIds.filter((x) => x !== p.id) });
              }}
            />
            <Button type="button" variant="ghost" label="vazgeç" onClick={() => setSure(false)} />
          </>
        ) : (
          <Button type="button" variant="ghost" label="ürünü sil" onClick={() => setSure(true)} />
        )}
      </div>
    </div>
  );
}
