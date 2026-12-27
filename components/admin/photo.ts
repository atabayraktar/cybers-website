import { cutPixels } from "@/lib/admin/cutout";

const URL_ = "/api/admin/foto";
async function send(url: string, body: Blob) {
  const r = await fetch(url, { method: "POST", body }).catch(() => null);
  if (r?.ok) return r;
  const j = (await r?.json().catch(() => null)) as { error?: string } | null;
  throw new Error(j?.error ?? "Bağlantı kurulamadı. Tekrar dene.");
}
/** The server makes it a webp, because browsers can not open an iPhone's HEIC. */
export const readable = async (file: Blob) => (await send(URL_, file)).blob();
export const store = async (photo: Blob, name: string) =>
  ((await (await send(`${URL_}?ad=${encodeURIComponent(name)}`, photo)).json()) as { src: string })
    .src;

export async function download(src: string) {
  const r = await fetch(src).catch(() => null);
  if (!r?.ok) throw new Error("Bu fotoğraf açılamadı. Dosyadan yeniden yükle.");
  return r.blob();
}

/** Removes the backdrop, here in the browser, and trims to the product. */
export async function cut(photo: Blob, solid: boolean): Promise<Blob> {
  const img = await createImageBitmap(photo);
  const k = Math.min(1, 1000 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  const w = (canvas.width = Math.round(img.width * k));
  const h = (canvas.height = Math.round(img.height * k));
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, w, h);
  const px = g.getImageData(0, 0, w, h);
  const box = cutPixels(px.data, w, h, { solid });
  if (!box) throw new Error("Üründen iz bulunamadı. Orijinali kullan.");
  canvas.width = box.w;
  canvas.height = box.h;
  g.putImageData(px, -box.x, -box.y);
  return new Promise((ok, no) =>
    canvas.toBlob((b) => (b ? ok(b) : no(new Error("Fotoğraf hazırlanamadı."))), "image/png"),
  );
}
