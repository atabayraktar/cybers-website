import type { AdminData } from "./types";

/** First problem that would break the site if saved, in the owner's words; null when all is well. */
export function findProblem(d: AdminData): string | null {
  const slugs = new Set<string>();
  const cats = new Set(d.categories.map((c) => c.id));
  for (const p of d.products) {
    const who = p.name.trim() || "adsız ürün";
    if (!p.name.trim()) return "Bir ürünün adı boş.";
    if (!/^[a-z0-9-]+$/.test(p.slug)) return `${who}: bağlantı adı geçersiz.`;
    if (slugs.has(p.slug)) return `${who}: bu bağlantı adı başka bir üründe var (${p.slug}).`;
    slugs.add(p.slug);
    if (!Number.isFinite(p.price) || p.price < 0) return `${who}: fiyat geçersiz.`;
    if (!Number.isInteger(p.stock) || p.stock < 0) return `${who}: stok geçersiz.`;
    if (!cats.has(p.categoryId)) return `${who}: kategori seç.`;
    if (!p.images.length) return `${who}: en az bir fotoğraf ekle.`;
  }
  for (const e of d.events) {
    if (!e.title.trim()) return "Bir etkinliğin başlığı boş.";
    if (Number.isNaN(Date.parse(`${e.date}T00:00:00`))) return `${e.title}: tarih seç.`;
    if (e.endDate && e.endDate < e.date) return `${e.title}: bitiş tarihi başlangıçtan önce.`;
    if (e.images.length < 2 || e.images.length > 4)
      return `${e.title}: 2 ile 4 arası fotoğraf ekle.`;
  }
  const s = d.site.shipping;
  if ([s.freeFrom, s.standard].some((n) => !Number.isFinite(n) || n < 0))
    return "Kargo ücretlerinden biri geçersiz.";
  // missing only when a panel opened before this setting existed saves
  if (Object.values(d.site.parcel ?? {}).some((n) => !Number.isFinite(n) || n <= 0))
    return "Kutu ölçülerinden biri geçersiz.";
  const { from, percent } = d.site.discount;
  if (!Number.isInteger(from) || from < 1) return "İndirim en az 1 üründen başlamalı.";
  if (!Number.isInteger(percent) || percent < 0 || percent > 90)
    return "İndirim oranı 0 ile 90 arasında olmalı.";
  return null;
}
