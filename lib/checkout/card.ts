import type { SavedCard } from "@/lib/api/types";

export type CardInput = { number: string; holder: string; expiry: string; cvc: string };
export type CardErrors = Partial<Record<keyof CardInput, string>>;

const digits = (s: string) => s.replace(/\D/g, "");

export function detectBrand(number: string): SavedCard["brand"] {
  const n = digits(number);
  if (/^3[47]/.test(n)) return "amex";
  if (/^9792/.test(n)) return "troy";
  if (/^(5[1-5]|2[2-7])/.test(n)) return "mastercard";
  return "visa";
}

/** G13: this is the only thing that may leave the form. No number, expiry or CVC. */
export function toRetained(input: CardInput): Omit<SavedCard, "id"> {
  const n = digits(input.number);
  return { brand: detectBrand(n), last4: n.slice(-4), holder: input.holder.trim() };
}

export function validateCard(c: CardInput): CardErrors {
  const e: CardErrors = {};
  const n = digits(c.number);
  if (n.length < 15 || n.length > 16) e.number = "Kart numarası 15 veya 16 haneli olmalı.";
  if (c.holder.trim().length < 3) e.holder = "Kart üzerindeki adı yaz.";
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(c.expiry.trim());
  if (!m || +m[1] < 1 || +m[1] > 12) e.expiry = "Son kullanma tarihi AA/YY biçiminde olmalı.";
  if (!/^\d{3,4}$/.test(c.cvc)) e.cvc = "CVC 3 veya 4 haneli olmalı.";
  return e;
}
