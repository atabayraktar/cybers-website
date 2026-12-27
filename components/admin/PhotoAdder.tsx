"use client";
import Image from "next/image";
import { useEffect, useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { slugify } from "@/lib/admin/array";
import { readable, squared, store } from "./photo";

type Props = {
  /** Used for the file name. */
  name: string;
  /** Product photos become square and bring their backdrop colour, which colours the card. */
  product?: boolean;
  onDone: (p: { src: string; bg?: string }) => void;
};

/** Pick a photo, look at it, then use it. */
export function PhotoAdder({ name, product, onDone }: Props) {
  const id = useId();
  const [shot, setShot] = useState<{ photo: Blob; bg?: string } | null>(null);
  const src = useObjectUrl(shot?.photo ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await job();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };

  return (
    <div className="flex flex-col gap-3">
      <input
        id={id}
        type="file"
        accept="image/*,.heic"
        className="peer sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f)
            void run(async () => {
              const photo = await readable(f);
              setShot(product ? await squared(photo) : { photo });
            });
        }}
      />
      <label
        htmlFor={id}
        className="grid min-h-16 cursor-pointer place-items-center border-2 border-dashed border-ink px-4 text-center font-mono text-sm transition-colors hover:bg-[#fff06b] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3"
      >
        {busy && !src ? "fotoğraf hazırlanıyor…" : src ? "başka fotoğraf seç" : "+ fotoğraf seç"}
      </label>
      {shot && src && (
        <div className="flex flex-col gap-3">
          <Image
            src={src}
            alt=""
            unoptimized
            width={240}
            height={300}
            style={{ background: shot.bg }}
            className={`aspect-4/5 w-1/2 border-2 border-ink ${product ? "object-contain" : "object-cover"}`}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              label={busy ? "bekle…" : "bunu kullan"}
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  const saved = await store(shot.photo, slugify(name));
                  setShot(null);
                  onDone({ src: saved, bg: shot.bg });
                })
              }
            />
            <Button type="button" variant="ghost" label="vazgeç" onClick={() => setShot(null)} />
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="bg-[#ff8a8a] px-3 py-2 font-mono text-xs">
          {error}
        </p>
      )}
    </div>
  );
}

function useObjectUrl(blob: Blob | null) {
  const url = useMemo(() => (blob ? URL.createObjectURL(blob) : ""), [blob]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return url;
}
