/** Longest order note, letters. */
export const NOTE_MAX = 500;

export type AddressInput = {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  district: string;
  line: string;
};
export type AddressErrors = Partial<Record<keyof AddressInput, string>>;

export const emptyAddress: AddressInput = {
  fullName: "",
  email: "",
  phone: "",
  city: "",
  district: "",
  line: "",
};

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

export function validateAddress(a: AddressInput, needEmail = true): AddressErrors {
  const e: AddressErrors = {};
  if (a.fullName.trim().length < 3) e.fullName = "Ad soyad gerekli.";
  if (needEmail && !isEmail(a.email)) e.email = "Geçerli bir e-posta adresi yaz.";
  if (!/^0?\d{10}$/.test(a.phone.replace(/[\s()-]/g, ""))) e.phone = "Telefon 10 haneli olmalı.";
  if (!a.city.trim()) e.city = "İl gerekli.";
  if (!a.district.trim()) e.district = "İlçe gerekli.";
  // the carriers take 11 to 200 letters
  if (a.line.trim().length < 11) e.line = "Açık adresi biraz daha ayrıntılı yaz.";
  else if (a.line.trim().length > 200) e.line = "Açık adres en fazla 200 harf olabilir.";
  return e;
}
