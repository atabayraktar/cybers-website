"use client";
import Image from "next/image";
import { useState } from "react";
import { removeBackground, type CutStatus } from "@/lib/admin/cutout";
import type { ProductImage } from "@/lib/api/types";
import { btn } from "./ui";

const read = (f: File) =>
  new Promise<string>((res) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.readAsDataURL(f);
  });

const SAMPLES = [
  { label: "Örnek 1: kupa", src: "/admin-samples/ornek-kupa.jpg" },
  { label: "Örnek 2: kase", src: "/admin-samples/ornek-kase.jpg" },
] as const;

type State =
  | { step: "idle" }
  | { step: "working"; before: string }
  | { step: "done"; before: string; after: string; status: CutStatus }
  | { step: "error" };

const STATUS_TEXT: Record<string, string> = {
  idle: "Fotoğraf seçilmedi.",
  working: "Arka plan siliniyor…",
  ok: "Arka plan silindi. Önizlemeyi kontrol et.",
  unclear: "Arka plan net seçilemedi. Sonuca bak, olmadıysa kendi PNG'ni yükle.",
  error: "Görsel okunamadı. Başka bir dosya dene.",
};

const checker =
  "bg-[conic-gradient(#e5e5e5_25%,#fff_0_50%,#e5e5e5_0_75%,#fff_0)] bg-size-[16px_16px]";

/** Mock of the cut-out service: canvas flood fill from the corners, then before/after preview. */
export function ImageUpload({ onUse, alt }: { onUse: (i: ProductImage) => void; alt: string }) {
  const [state, setState] = useState<State>({ step: "idle" });
  const label = alt || "Ürün fotoğrafı";

  async function start(before: string) {
    setState({ step: "working", before });
    try {
      const { url, status } = await removeBackground(before);
      setState({ step: "done", before, after: url, status });
    } catch {
      setState({ step: "error" });
    }
  }
  const key = state.step === "done" ? state.status : state.step;
  const pic = "aspect-4/5 w-40 object-contain";

  return (
    <div className="flex flex-col gap-3 border border-neutral-300 p-3 text-sm">
      <label className="flex flex-col gap-1">
        Fotoğraf yükle (arka plan otomatik silinir)
        <input
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) await start(await read(f));
          }}
        />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <span>Ya da örnek dene:</span>
        {SAMPLES.map((s) => (
          <button key={s.src} type="button" className={btn} onClick={() => start(s.src)}>
            {s.label}
          </button>
        ))}
      </div>
      <p role="status" className="font-medium">
        {STATUS_TEXT[key]}
      </p>
      {(state.step === "working" || state.step === "done") && (
        <div className="flex flex-wrap gap-4">
          <figure className="flex flex-col gap-1">
            <Image
              src={state.before}
              alt="Yüklenen fotoğraf (önce)"
              unoptimized
              width={160}
              height={200}
              className={pic}
            />
            <figcaption>Önce</figcaption>
          </figure>
          {state.step === "done" && (
            <figure className="flex flex-col gap-1">
              <Image
                src={state.after}
                alt="Arka planı silinmiş fotoğraf (sonra)"
                unoptimized
                width={160}
                height={200}
                className={`${pic} ${checker}`}
              />
              <figcaption>Sonra</figcaption>
            </figure>
          )}
        </div>
      )}
      {state.step === "done" && (
        <button
          type="button"
          className={`${btn} self-start`}
          onClick={() => {
            onUse({ src: state.after, alt: label, transparent: true });
            setState({ step: "idle" });
          }}
        >
          Bu hali kullan
        </button>
      )}
      <label className="flex flex-col gap-1">
        Kendi PNG&apos;mi yükleyeceğim
        <input
          type="file"
          accept="image/png"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) {
              onUse({ src: await read(f), alt: label, transparent: true });
              setState({ step: "idle" });
            }
          }}
        />
      </label>
    </div>
  );
}
