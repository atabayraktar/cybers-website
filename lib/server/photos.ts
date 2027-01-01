import type { ReadableStream } from "@cloudflare/workers-types";
import { backdrop } from "@/lib/admin/backdrop";
import widths from "@/lib/imageWidths.json";
import { SITE_URL } from "@/lib/site";
import { Problem } from "./account";
import { newId } from "./crypto";
import type { Env } from "./env";

type Services = Pick<Env, "IMAGES" | "PHOTOS">;
const MAX_BYTES = 20 * 1024 * 1024;
const unreadable = () => new Problem("Fotoğraf okunamadı. Başka bir dosya dene.", 422);
const stream = (b: ArrayBuffer) => new Response(b).body as unknown as ReadableStream<Uint8Array>;

async function make(env: Services, from: ArrayBuffer, width: number, quality: number) {
  const out = await env.IMAGES.input(stream(from))
    .transform({ width, height: width, fit: "scale-down" })
    .output({ format: "image/webp", quality });
  return (out.response() as unknown as Response).arrayBuffer();
}

/** Any photo, iPhone's HEIC included, as an upright webp the browser can show. */
export async function prepare(env: Services, from: ArrayBuffer) {
  if (!from.byteLength || from.byteLength > MAX_BYTES)
    throw new Problem("Fotoğraf çok büyük. En fazla 20 MB olabilir.", 422);
  return make(env, from, 1400, 90).catch((e) => {
    console.error("photo", e);
    throw unreadable();
  });
}

/** The photo's own studio backdrop, as the panel reads it from the photos added there. */
export async function backdropOf(env: Services, from: ArrayBuffer) {
  const size = 200;
  const out = await env.IMAGES.input(stream(from))
    .transform({ width: size, height: size, fit: "squeeze" })
    .output({ format: "rgba" });
  const raw = new Uint8Array(await (out.response() as unknown as Response).arrayBuffer());
  return raw.length === size * size * 4 ? backdrop(raw, size, size) : undefined;
}

/** Shopier takes no webp: a stored photo as a jpg, kept next to it. Answers with its path. */
export async function jpegOf(env: Services & Pick<Env, "ASSETS">, src: string) {
  const stored = /^\/foto\/([a-z0-9-]+)\.webp$/.exec(src)?.[1];
  // the first products' photos are files of the project
  const file =
    stored ??
    src
      .replace(/\.\w+$/, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-/, "");
  let from: ArrayBuffer | null = null;
  if (stored) from = await env.PHOTOS.get(`${stored}.webp`, { type: "arrayBuffer" });
  else if (src.startsWith("/")) {
    const r = await env.ASSETS.fetch(SITE_URL + src);
    if (r.ok) from = await r.arrayBuffer();
  }
  if (!from) throw new Error(`no stored photo: ${src}`);
  const out = await env.IMAGES.input(stream(from)).output({ format: "image/jpeg", quality: 90 });
  const jpeg = await (out.response() as unknown as Response).arrayBuffer();
  await env.PHOTOS.put(`${file}-tam.jpg`, jpeg);
  return `/foto/${file}-tam.jpg`;
}

/** Stores the photo in every width the site asks for (lib/imageLoader.ts), and one for link previews. */
export async function savePhoto(env: Services, name: string, from: ArrayBuffer) {
  if (!from.byteLength || from.byteLength > MAX_BYTES) throw unreadable();
  const id = `${name.replace(/[^a-z0-9-]/g, "").slice(0, 60) || "gorsel"}-${newId()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 8)}`;
  const put = (file: string, data: ArrayBuffer) => env.PHOTOS.put(file, data);
  try {
    const share = env.IMAGES.input(stream(from))
      .transform({ width: 1200, height: 630, fit: "pad", background: "#fff06b" })
      .output({ format: "image/jpeg", quality: 84 })
      .then((o) => (o.response() as unknown as Response).arrayBuffer());
    await Promise.all([
      make(env, from, 1400, 88).then((d) => put(`${id}.webp`, d)),
      share.then((d) => put(`${id}-paylas.jpg`, d)),
      ...[...widths.imageSizes, ...widths.deviceSizes].map((w) =>
        make(env, from, w, 78).then((d) => put(`${id}-${w}.webp`, d)),
      ),
    ]);
  } catch (e) {
    console.error("photo", e);
    throw unreadable();
  }
  return `/foto/${id}.webp`;
}
