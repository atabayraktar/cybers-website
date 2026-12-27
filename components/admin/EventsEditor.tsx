"use client";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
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
                  type="time"
                  label="saat"
                  value={e.time ?? ""}
                  onChange={(x) => set({ time: x.target.value })}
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
                  {e.image ? (
                    <div className="flex items-end gap-2">
                      <Image
                        src={e.image}
                        alt=""
                        unoptimized
                        width={160}
                        height={160}
                        className="size-32 border-2 border-ink object-cover"
                      />
                      <IconButton
                        icon="trash"
                        danger
                        label="Fotoğrafı kaldır"
                        onClick={() => set({ image: "" })}
                      />
                    </div>
                  ) : (
                    <PhotoAdder name={e.title} onDone={({ src }) => set({ image: src })} />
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
