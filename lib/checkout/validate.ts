export type AddressInput = {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  district: string;
  line: string;
  postalCode: string;
};
export type AddressErrors = Partial<Record<keyof AddressInput, string>>;

export const emptyAddress: AddressInput = {
  fullName: "",
  email: "",
  phone: "",
  city: "",
  district: "",
  line: "",
  postalCode: "",
};

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

export function validateAddress(a: AddressInput, needEmail = true): AddressErrors {
  const e: AddressErrors = {};
  if (a.fullName.trim().length < 3) e.fullName = "Ad soyad gerekli.";
  if (needEmail && !isEmail(a.email)) e.email = "Geçerli bir e-posta adresi yaz.";
  if (!/^0?\d{10}$/.test(a.phone.replace(/[\s()-]/g, ""))) e.phone = "Telefon 10 haneli olmalı.";
  if (!a.city.trim()) e.city = "İl gerekli.";
  if (!a.district.trim()) e.district = "İlçe gerekli.";
  if (a.line.trim().length < 8) e.line = "Açık adresi biraz daha ayrıntılı yaz.";
  if (!/^\d{5}$/.test(a.postalCode.trim())) e.postalCode = "Posta kodu 5 haneli olmalı.";
  return e;
}
