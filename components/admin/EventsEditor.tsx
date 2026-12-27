"use client";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { moveItem } from "@/lib/admin/array";
import type { EventItem } from "@/lib/api/types";
import { isPast } from "@/lib/events/sort";
import { useAdmin } from "@/lib/store/admin";
import { PhotoAdder } from "./PhotoAdder";
import { Area, IconButton, pastel } from "./ui";

const today = () => new Date().toLocaleDateString("sv-SE");

export function EventsEditor() {
  const events = useAdmin((s) => s.draft!.events);
  const save = (e: EventItem[]) => useAdmin.getState().patch({ events: e });
  return (
    <div className="flex flex-col gap-5">
      <Button
        type="button"
        label="+ yeni etkinlik"
        pastel={2}
        className="self-start"
        onClick={() =>
          save([
            {
              id: `e${Date.now().toString(36)}`,
              title: "Yeni etkinlik",
              date: today(),
              time: "",
              location: "",
              description: "",
              images: [],
              instagramUrl: "https://ig.me/m/cybers.atelier",
            },
            ...events,
          ])
        }
      />
      {events.length === 0 && <p className="font-mono text-sm">henüz etkinlik yok.</p>}
      <ul className="grid items-start gap-5 xl:grid-cols-2">
        {events.map((e, i) => {
          const set = (v: Partial<EventItem>) =>
            save(events.map((x) => (x.id === e.id ? { ...x, ...v } : x)));
          return (
            <li key={e.id} className="border-2 border-ink">
              <header
                style={{ background: pastel(i + 1) }}
                className="flex items-center justify-between gap-3 border-b-2 border-ink py-2 pl-4 pr-2"
              >
                <h2 className="min-w-0 truncate font-display text-xl">{e.title || "adsız"}</h2>
                <span className="flex shrink-0 items-center gap-2">
                  {e.date && !isPast(e) && (
                    <span className="bg-ink px-2 py-1 font-mono text-[11px] text-white">
                      yakında
                    </span>
                  )}
                  <IconButton
                    icon="trash"
                    danger
                    label={`${e.title}: sil`}
                    onClick={() => save(events.filter((x) => x.id !== e.id))}
                  />
                </span>
              </header>
              <div className="grid gap-4 p-4 sm:grid-cols-2">
                <Field
                  className="sm:col-span-2"
                  label="başlık"
                  value={e.title}
                  onChange={(x) => set({ title: x.target.value })}
                />
                <Field
                  type="date"
                  label="tarih (ileri tarihse yakında yazar)"
                  value={e.date}
                  onChange={(x) => set({ date: x.target.value })}
                />
                <Field
                  type="date"
                  label="bitiş tarihi (tek günse boş)"
                  value={e.endDate ?? ""}
                  onChange={(x) => set({ endDate: x.target.value })}
                />
                <Field
                  type="time"
                  label="saat"
                  value={e.time ?? ""}
                  onChange={(x) => set({ time: x.target.value })}
                />
                <Field
                  type="time"
                  label="bitiş saati (yoksa boş)"
                  value={e.endTime ?? ""}
                  onChange={(x) => set({ endTime: x.target.value })}
                />
                <Field
                  label="yer"
                  value={e.location}
                  onChange={(x) => set({ location: x.target.value })}
                />
                <Field
                  label="katıl bağlantısı"
                  value={e.instagramUrl}
                  onChange={(x) => set({ instagramUrl: x.target.value })}
                />
                <div className="sm:col-span-2">
                  <Area
                    label="açıklama"
                    value={e.description}
                    onChange={(x) => set({ description: x.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <p className="mb-2 font-mono text-xs">fotoğraflar (en az 2, en çok 4)</p>
                  {e.images.length > 0 && (
                    <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {e.images.map((src, k) => (
                        <li key={src} className="flex flex-col gap-2">
                          <Image
                            src={src}
                            alt=""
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
                              disabled={k === 0}
                              onClick={() => set({ images: moveItem(e.images, k, -1) })}
                            />
                            <IconButton
                              small
                              danger
                              icon="trash"
                              label="Fotoğrafı kaldır"
                              onClick={() => set({ images: e.images.filter((x) => x !== src) })}
                            />
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {e.images.length < 4 && (
                    <PhotoAdder
                      name={e.title}
                      onDone={({ src }) => set({ images: [...e.images, src] })}
                    />
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
