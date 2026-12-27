/**
 * Fills published products that have no size text from the owner's own Shopier account, through the
 * official API (read only). Needs SHOPIER_TOKEN in .env.local. Run: npm run shopier:fill
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { cutout } from "../lib/admin/cutout.ts";

const token = process.env.SHOPIER_TOKEN;
if (!token) {
  console.error("SHOPIER_TOKEN yok. .env.local dosyasına ekle.");
  process.exit(1);
}
const FILE = "content/products.json";
const products = JSON.parse(await readFile(FILE, "utf8"));

/** "Yükseklik: 8 cm / Çap: 7 cm / note / tüm ürünler el yapımıdır…" -> size line and own note. */
function split(html) {
  const lines = html
    .replace(/<br\s*\/?>|<\/(p|div|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, "&")
    .split(/tüm ürünler/i)[0]
    .split("\n")
    .map((l) => l.replace(/^[\s*]+/, "").trim())
    .filter(Boolean);
  const isSize = (l) => /\d\s*cm/i.test(l);
  return {
    sizeText: lines.filter(isSize).join(" · ").replace("İp Dahil Uzunluk", "İp dahil uzunluk"),
    description: lines
      .filter((l) => !isSize(l))
      .join("\n")
      .replace("Polimer Kil'den", "Polimer kilden"),
  };
}

let filled = 0;
for (const p of products.filter((x) => /^s\d+$/.test(x.id) && x.stock > 0 && !x.sizeText)) {
  const r = await fetch(`https://api.shopier.com/v1/products/${p.id.slice(1)}`, {
    headers: { accept: "application/json", authorization: `Bearer ${token}` },
  });
  if (r.status === 401 || r.status === 403) {
    console.error(
      r.status === 401
        ? "Shopier anahtarı geçersiz."
        : "Anahtar geçerli ama Shopier ürünlere erişimi reddediyor (403).",
    );
    process.exit(1);
  }
  if (!r.ok) {
    console.log(`atlandı (${r.status}): ${p.name}`);
    continue;
  }
  const item = await r.json();
  const text = split(item.description ?? "");
  p.sizeText = text.sizeText;
  p.description ||= text.description;

  const media = (item.media ?? []).toSorted((a, b) => a.placement - b.placement);
  for (let n = p.images.length; n < media.length; n++) {
    const pic = await fetch(media[n].url);
    if (!pic.ok) continue;
    const input = Buffer.from(await pic.arrayBuffer());
    // follow the cover: a product shown on its original backdrop keeps it in every photo
    const cut = p.images[0].transparent
      ? await cutout(input, { solid: p.categoryId === "bardak" })
      : null;
    const transparent = !!cut && cut.share > 0.03 && cut.share < 0.9;
    const image = transparent
      ? cut.image
      : await sharp(input).rotate().resize(1400, 1400, { fit: "inside" }).webp().toBuffer();
    const src = `/products/${p.slug}/${n + 1}.webp`;
    await mkdir(`public/products/${p.slug}`, { recursive: true });
    await writeFile(`public${src}`, image);
    p.images.push({ src, alt: `${p.name.replace(/"/g, "")}, ${n + 1}. görsel`, transparent });
  }
  filled++;
  console.log(`${p.name} | ${p.sizeText || "ÖLÇÜ YOK"} | ${p.images.length} fotoğraf`);
}
await writeFile(FILE, `${JSON.stringify(products, null, 2)}\n`);
console.log(`${filled} ürün tamamlandı.`);
