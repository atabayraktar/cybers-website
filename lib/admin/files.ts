import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Product } from "@/lib/api/types";
import type { AdminData } from "./types";

/** Reads and writes the site's content files. Runs only inside `next dev` on the owner's computer. */
const CONTENT = path.join(process.cwd(), "content");
const PUBLIC = path.join(process.cwd(), "public");

const read = async <T>(name: string): Promise<T> =>
  JSON.parse(await readFile(path.join(CONTENT, `${name}.json`), "utf8"));
/** Through a temp file, so a crash mid-write never leaves a broken JSON behind. */
async function write(name: string, data: unknown) {
  const to = path.join(CONTENT, `${name}.json`);
  await writeFile(`${to}.tmp`, `${JSON.stringify(data, null, 2)}\n`);
  await rename(`${to}.tmp`, to);
}

export async function readContent(): Promise<AdminData> {
  const [live, hidden, categories, events, site] = await Promise.all([
    read<Product[]>("products"),
    read<Product[]>("products-archive"),
    read<AdminData["categories"]>("categories"),
    read<AdminData["events"]>("events"),
    read<AdminData["site"]>("site"),
  ]);
  return { products: [...live, ...hidden], categories, events, site };
}

/** Published products go to the file the site reads, the rest to the archive. */
export async function writeContent(d: Partial<AdminData>) {
  if (d.products) {
    const sorted = [...d.products].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    await write(
      "products",
      sorted.filter((p) => p.published),
    );
    await write(
      "products-archive",
      sorted.filter((p) => !p.published),
    );
  }
  if (d.categories) await write("categories", d.categories);
  if (d.events) await write("events", d.events);
  if (d.site) await write("site", d.site);
}

/** Instagram photos already in the project, offered as hero pictures. */
export const listInstagram = async () =>
  (await readdir(path.join(PUBLIC, "instagram"))).map((f) => `/instagram/${f}`);

export async function saveUpload(name: string, image: Buffer): Promise<string> {
  const file = `${name || "gorsel"}-${Date.now().toString(36)}.webp`;
  await mkdir(path.join(PUBLIC, "uploads"), { recursive: true });
  await writeFile(path.join(PUBLIC, "uploads", file), image);
  return `/uploads/${file}`;
}

/** A picture by data URL, by path inside /public, or from Shopier's image server; nothing else. */
export async function loadImage(src: string): Promise<Buffer> {
  const data = /^data:image\/[\w.+-]+;base64,(.+)$/.exec(src);
  if (data) return Buffer.from(data[1], "base64");
  if (src.startsWith("https://cdn.shopier.app/")) {
    const r = await fetch(src, { redirect: "error" });
    if (!r.ok) throw new Error("image");
    return Buffer.from(await r.arrayBuffer());
  }
  const file = path.resolve(PUBLIC, `.${src}`);
  if (!src.startsWith("/") || !file.startsWith(PUBLIC + path.sep)) throw new Error("image");
  return readFile(file);
}
