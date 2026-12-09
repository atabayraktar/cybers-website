"use client";
import Image from "next/image";
import { useState } from "react";
import { moveItem } from "@/lib/admin/array";
import { useAdmin } from "@/lib/store/admin";
import { ImageUpload } from "./ImageUpload";
import { btn, inp } from "./ui";

const patch = (p: Parameters<ReturnType<typeof useAdmin.getState>["patch"]>[0]) =>
  useAdmin.getState().patch(p);
const h2 = "mb-2 text-lg font-semibold";

export function InfoBarEditor() {
  const items = useAdmin((s) => s.infoBar);
  const [text, setText] = useState("");
  const edit = (id: string, v: object) =>
    patch({ infoBar: items.map((x) => (x.id === id ? { ...x, ...v } : x)) });
  return (
    <section>
      <h2 className={h2}>Bilgi çubuğu</h2>
      <ul className="flex flex-col gap-2">
        {items.map((it, i) => (
          <li key={it.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              aria-label="Göster"
              checked={it.on}
              onChange={(e) => edit(it.id, { on: e.target.checked })}
            />
            <input
              aria-label="Metin"
              className={inp}
              value={it.text}
              onChange={(e) => edit(it.id, { text: e.target.value })}
            />
            <button
              type="button"
              className={btn}
              aria-label="Yukarı"
              onClick={() => patch({ infoBar: moveItem(items, i, -1) })}
            >
              ↑
            </button>
            <button
              type="button"
              className={btn}
              aria-label="Aşağı"
              onClick={() => patch({ infoBar: moveItem(items, i, 1) })}
            >
              ↓
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => patch({ infoBar: items.filter((x) => x.id !== it.id) })}
            >
              Sil
            </button>
          </li>
        ))}
      </ul>
      <form
        className="mt-2 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) {
            patch({ infoBar: [...items, { id: `i${Date.now()}`, text: text.trim(), on: true }] });
            setText("");
          }
        }}
      >
        <input
          aria-label="Yeni metin"
          className={inp}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Yeni metin"
        />
        <button type="submit" className={btn}>
          Ekle
        </button>
      </form>
    </section>
  );
}

export function HeroEditor() {
  const imgs = useAdmin((s) => s.heroImages);
  return (
    <section>
      <h2 className={h2}>Hero görselleri</h2>
      <ul className="mb-2 flex flex-wrap gap-3">
        {imgs.map((im, i) => (
          <li key={im.src + i} className="flex w-32 flex-col gap-1 text-xs">
            <Image
              src={im.src}
              alt={im.alt}
              unoptimized
              width={128}
              height={128}
              className="size-32 object-cover"
            />
            <div className="flex gap-1">
              <button
                type="button"
                className={btn}
                aria-label="Sola"
                onClick={() => patch({ heroImages: moveItem(imgs, i, -1) })}
              >
                ←
              </button>
              <button
                type="button"
                className={btn}
                aria-label="Sağa"
                onClick={() => patch({ heroImages: moveItem(imgs, i, 1) })}
              >
                →
              </button>
              <button
                type="button"
                className={btn}
                onClick={() => patch({ heroImages: imgs.filter((_, k) => k !== i) })}
              >
                Sil
              </button>
            </div>
          </li>
        ))}
      </ul>
      <ImageUpload
        alt="Hero görseli"
        onUse={(im) => patch({ heroImages: [...imgs, { src: im.src, alt: im.alt }] })}
      />
    </section>
  );
}

export function ShowcaseEditor() {
  const ids = useAdmin((s) => s.showcaseIds);
  const products = useAdmin((s) => s.products);
  return (
    <section>
      <h2 className={h2}>Vitrin ({ids.length}/4)</h2>
      <ul className="grid gap-1 text-sm sm:grid-cols-2">
        {products.map((p) => (
          <li key={p.id}>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={ids.includes(p.id)}
                disabled={!ids.includes(p.id) && ids.length >= 4}
                onChange={(e) =>
                  patch({
                    showcaseIds: e.target.checked ? [...ids, p.id] : ids.filter((x) => x !== p.id),
                  })
                }
              />
              {p.name}
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function NotesEditor() {
  const notes = useAdmin((s) => s.notes);
  return (
    <section>
      <h2 className={h2}>Hakkımızda notları</h2>
      {notes.map((n, i) => (
        <label key={i} className="mb-2 flex flex-col gap-1 text-sm">
          {n.who}
          <textarea
            rows={3}
            className={inp}
            value={n.text}
            onChange={(e) =>
              patch({ notes: notes.map((x, k) => (k === i ? { ...x, text: e.target.value } : x)) })
            }
          />
        </label>
      ))}
    </section>
  );
}

const FIELDS = [
  ["title", "Başlık"],
  ["date", "Tarih (YYYY-AA-GG)"],
  ["time", "Saat"],
  ["location", "Yer"],
  ["description", "Açıklama"],
  ["image", "Görsel yolu"],
  ["instagramUrl", "Instagram bağlantısı"],
] as const;

export function EventsEditor() {
  const events = useAdmin((s) => s.events);
  return (
    <section>
      <h2 className={h2}>Etkinlikler</h2>
      <div className="flex flex-col gap-4">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="grid gap-2 border border-neutral-300 p-3 text-sm sm:grid-cols-2"
          >
            {FIELDS.map(([k, label]) => (
              <label key={k} className="flex flex-col gap-1">
                {label}
                <input
                  className={inp}
                  value={ev[k] ?? ""}
                  onChange={(e) =>
                    patch({
                      events: events.map((x) =>
                        x.id === ev.id ? { ...x, [k]: e.target.value } : x,
                      ),
                    })
                  }
                />
              </label>
            ))}
            <button
              type="button"
              className={`${btn} self-end justify-self-start`}
              onClick={() => patch({ events: events.filter((x) => x.id !== ev.id) })}
            >
              Sil
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className={`${btn} mt-2`}
        onClick={() =>
          patch({
            events: [
              ...events,
              {
                id: `e${Date.now()}`,
                title: "Yeni etkinlik",
                date: "",
                location: "",
                description: "",
                instagramUrl: "https://www.instagram.com/[handle]",
              },
            ],
          })
        }
      >
        Etkinlik ekle
      </button>
    </section>
  );
}
