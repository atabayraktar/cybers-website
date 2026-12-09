export function moveItem<T>(a: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= a.length) return a;
  const n = [...a];
  [n[i], n[j]] = [n[j], n[i]];
  return n;
}

const TR: Record<string, string> = { ğ: "g", ü: "u", ş: "s", ı: "i", ö: "o", ç: "c" };
export const slugify = (s: string) =>
  s
    .toLocaleLowerCase("tr")
    .replace(/[ğüşıöç]/g, (c) => TR[c])
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
