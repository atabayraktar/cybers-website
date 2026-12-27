import { backdrop } from "@/lib/admin/backdrop";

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

/** Makes a product photo square by carrying its backdrop colour on, and tells that colour. */
export async function squared(photo: Blob): Promise<{ photo: Blob; bg: string }> {
  const img = await createImageBitmap(photo);
  const k = Math.min(1, 1400 / Math.max(img.width, img.height));
  const w = Math.round(img.width * k);
  const h = Math.round(img.height * k);
  const canvas = document.createElement("canvas");
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  canvas.width = w;
  canvas.height = h;
  g.drawImage(img, 0, 0, w, h);
  const bg = backdrop(g.getImageData(0, 0, w, h).data, w, h);
  if (w === h) return { photo, bg };

  const side = Math.max(w, h);
  canvas.width = canvas.height = side; // also clears it
  const x = Math.round((side - w) / 2);
  const y = Math.round((side - h) / 2);
  g.fillStyle = bg;
  g.fillRect(0, 0, side, side);
  g.drawImage(img, x, y, w, h);
  // the photo's edges fade into the added strips
  const soft = Math.round(side * 0.05);
  const fade = (x0: number, y0: number, x1: number, y1: number) => {
    const to = g.createLinearGradient(x0, y0, x1, y1);
    to.addColorStop(0, bg);
    to.addColorStop(1, `${bg}00`);
    g.fillStyle = to;
    g.fillRect(
      Math.min(x0, x1),
      Math.min(y0, y1),
      Math.abs(x1 - x0) || side,
      Math.abs(y1 - y0) || side,
    );
  };
  if (w < h) {
    fade(x, 0, x + soft, 0);
    fade(x + w, 0, x + w - soft, 0);
  } else {
    fade(0, y, 0, y + soft);
    fade(0, y + h, 0, y + h - soft);
  }
  const out = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/webp", 0.92));
  if (!out) throw new Error("Fotoğraf hazırlanamadı.");
  return { photo: out, bg };
}
