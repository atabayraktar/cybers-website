// Runs after the Cloudflare build. For every picture in public/ writes .open-next/assets/_i/<path>-<width>.webp (the names
// lib/imageLoader.ts asks for), and the 1200x630 link preview of every product, og/urun-<slug>.jpg.
// Results are cached in node_modules/.cache/site-images by content, so later builds only do new pictures.
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { cpus } from "node:os";
import { dirname, join } from "node:path";
import sharp from "sharp";

const OUT = ".open-next/assets";
const CACHE = "node_modules/.cache/site-images";
const QUALITY = 78;
// shared with next.config.ts
const { imageSizes, deviceSizes } = JSON.parse(readFileSync("lib/imageWidths.json", "utf8"));
mkdirSync(CACHE, { recursive: true });
sharp.concurrency(1);

const put = (from, to) => {
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
};
const key = (...parts) =>
  parts.reduce((h, p) => h.update(p).update("|"), createHash("sha1")).digest("hex");
let made = 0;
async function cached(name, to, make) {
  const file = join(CACHE, name);
  if (!existsSync(file)) {
    writeFileSync(file, await make());
    made++;
  }
  put(file, to);
}

const seen = new Map();
const jobs = [];
for (const e of readdirSync("public", { recursive: true, withFileTypes: true })) {
  if (!e.isFile() || !/\.(webp|png|jpe?g)$/i.test(e.name)) continue;
  const src = join(e.parentPath, e.name).replaceAll("\\", "/");
  const base = src.slice("public".length).replace(/\.\w+$/, "");
  if (seen.has(base)) throw new Error(`Same name, different type: ${seen.get(base)} and ${src}`);
  seen.set(base, src);
  jobs.push(async () => {
    const data = readFileSync(src);
    for (const w of [...imageSizes, ...deviceSizes])
      await cached(`${key(data, `w${w} q${QUALITY}`)}.webp`, `${OUT}/_i${base}-${w}.webp`, () =>
        sharp(data)
          .rotate()
          .resize({ width: w, withoutEnlargement: true })
          .webp({ quality: QUALITY, effort: 5 })
          .toBuffer(),
      );
  });
}

// link previews: only the product, on its photo's own backdrop colour or a flat one
const GROUNDS = ["#ff8a8a", "#fff06b", "#c9b6ff", "#a8d8ff", "#ffc59e", "#ffb3e6", "#bdf5d8"];
const groundFor = (id) =>
  GROUNDS[[...id].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7) % GROUNDS.length];
const products = JSON.parse(readFileSync("content/products.json", "utf8")).filter(
  (p) => p.images[0]?.src.startsWith("/") && existsSync(`public${p.images[0].src}`),
);
for (const p of products)
  jobs.push(async () => {
    const { src, bg, transparent } = p.images[0];
    const data = readFileSync(`public${src}`);
    const background = bg ?? groundFor(p.id);
    await cached(
      `${key(data, `urun1 ${background}`)}.jpg`,
      `${OUT}/og/urun-${p.slug}.jpg`,
      async () => {
        const box = transparent ? 540 : 630;
        const photo = await sharp(data)
          .rotate()
          .resize(box, box, { fit: "inside" })
          .png()
          .toBuffer();
        return sharp({ create: { width: 1200, height: 630, channels: 3, background } })
          .composite([{ input: photo }])
          .jpeg({ quality: 84, mozjpeg: true })
          .toBuffer();
      },
    );
  });

const queue = jobs.values();
await Promise.all(
  Array.from({ length: Math.max(2, cpus().length - 2) }, async () => {
    for (const job of queue) await job();
  }),
);
console.log(
  `build-images: ${seen.size} pictures, ${products.length} link previews, ${made} new files`,
);
