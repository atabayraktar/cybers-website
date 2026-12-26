"use client";
import Image from "next/image";
import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { adminFetch } from "@/lib/store/admin";
import { Toggle } from "./ui";

const readFile = (f: File) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = rej;
    r.readAsDataURL(f);
  });

type Props = {
  /** Used for the file name. */
  name: string;
  /** Offer background removal (product photos). */
  cutting?: boolean;
  /** Edit this existing picture instead of choosing a file. */
  source?: string;
  onDone: (p: { src: string; transparent: boolean }) => void;
  onCancel?: () => void;
};

/** Pick a photo, optionally cut its background away, look at both versions, then use it. */
export function PhotoAdder({ name, cutting, source, onDone, onCancel }: Props) {
  const id = useId();
  const [src, setSrc] = useState(source ?? "");
  const [cut, setCut] = useState("");
  const [solid, setSolid] = useState(false);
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
  const preview = (from: string, isSolid: boolean) =>
    run(async () => {
      const r = await adminFetch<{ src: string }>("gorsel", {
        src: from,
        cut: true,
        solid: isSolid,
      });
      setCut(r.src);
    });
  const use = (transparent: boolean) =>
    run(async () => {
      const r = await adminFetch<{ src: string }>("gorsel", {
        src,
        name,
        cut: transparent,
        solid,
        save: true,
      });
      setSrc("");
      setCut("");
      onDone({ src: r.src, transparent });
    });

  return (
    <div className="flex flex-col gap-3">
      {!source && (
        <>
          <input
            id={id}
            type="file"
            accept="image/*"
            className="peer sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f)
                void run(async () => {
                  setCut("");
                  setSrc(await readFile(f));
                });
            }}
          />
          <label
            htmlFor={id}
            className="grid min-h-16 cursor-pointer place-items-center border-2 border-dashed border-ink px-4 text-center font-mono text-sm transition-colors hover:bg-[#fff06b] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3"
          >
            {src ? "başka fotoğraf seç" : "+ fotoğraf seç"}
          </label>
        </>
      )}
      {src && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <Shot src={src} label="orijinal" />
            {cut && <Shot src={cut} label="arka plansız" cut />}
          </div>
          {cutting && (
            <Toggle
              on={solid}
              label="kulpsuz bardak / kase (içi delinmesin)"
              onChange={(v) => {
                setSolid(v);
                if (cut) void preview(src, v);
              }}
            />
          )}
          <div className="flex flex-wrap gap-2">
            {cutting && !cut && (
              <Button
                type="button"
                label={busy ? "bekle…" : "arka planı sil"}
                disabled={busy}
                onClick={() => void preview(src, solid)}
              />
            )}
            {cut && (
              <Button
                type="button"
                label="bunu kullan"
                disabled={busy}
                onClick={() => void use(true)}
              />
            )}
            {!source && (
              <Button
                type="button"
                variant="ghost"
                label={cutting ? "orijinali kullan" : "bunu kullan"}
                disabled={busy}
                onClick={() => void use(false)}
              />
            )}
            <Button
              type="button"
              variant="ghost"
              label="vazgeç"
              onClick={() => {
                setSrc(source ?? "");
                setCut("");
                onCancel?.();
              }}
            />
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

function Shot({ src, label, cut }: { src: string; label: string; cut?: boolean }) {
  return (
    <figure className="flex flex-col gap-1 font-mono text-xs">
      <Image
        src={src}
        alt=""
        unoptimized
        width={240}
        height={300}
        className={`aspect-4/5 w-full border-2 border-ink ${cut ? "bg-[#ffb3e6] object-contain p-[8%]" : "object-cover"}`}
      />
      <figcaption>{label}</figcaption>
    </figure>
  );
}
