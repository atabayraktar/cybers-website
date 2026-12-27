// Runs after the Cloudflare build. For every picture in public/ writes .open-next/assets/_i/<path>-<width>.webp (the names
// lib/imageLoader.ts asks for), and the 1200x630 share pictures og/*.jpg (share-images.mjs).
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
import { groupShare, homeShare, productShare, SHARE_VERSION, usable } from "./share-images.mjs";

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

// share pictures: general, shop, one per category, one per product
const read = (name) => JSON.parse(readFileSync(`content/${name}.json`, "utf8"));
const products = read("products").filter(usable);
const bytes = (list) => list.map((p) => readFileSync(`public${p.images[0].src}`));
const share = (name, parts, make) =>
  jobs.push(() =>
    cached(`${key(name, SHARE_VERSION, ...parts)}.jpg`, `${OUT}/og/${name}.jpg`, make),
  );
// newest cut-outs that can still be bought; anything else only when there are too few
const best = (list) =>
  [...list]
    .sort(
      (a, b) =>
        Number(b.stock > 0) - Number(a.stock > 0) ||
        Number(b.images[0].transparent ?? false) - Number(a.images[0].transparent ?? false) ||
        b.createdAt.localeCompare(a.createdAt),
    )
    .slice(0, 3);
const portraits = ["ata", "ekin", "budu", "minike"].map((n) =>
  readFileSync(`public/about/${n}.webp`),
);
share("site-home", portraits, homeShare);
const mix = ["bardak", "slugs", "kase"].flatMap((c) =>
  best(products.filter((p) => p.categoryId === c)).slice(0, 1),
);
share("site-shop", bytes(mix), () => groupShare("shop", mix));
for (const c of read("categories")) {
  const top = best(products.filter((p) => p.categoryId === c.id));
  share(`kategori-${c.slug}`, bytes(top), () => groupShare(c.id, top));
}
for (const p of products) share(p.slug, [p.id, ...bytes([p])], () => productShare(p));

const queue = jobs.values();
await Promise.all(
  Array.from({ length: Math.max(2, cpus().length - 2) }, async () => {
    for (const job of queue) await job();
  }),
);
console.log(
  `build-images: ${seen.size} pictures, ${products.length} share pictures, ${made} new files`,
);
