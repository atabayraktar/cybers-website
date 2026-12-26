import { site } from "@/lib/content";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://cybers.studio";

export const NAV = [
  { label: "ana sayfa", href: "/", section: "hero" },
  { label: "shop", href: "/shop", section: null },
  { label: "hakkımızda", href: "/#hakkimizda", section: "hakkimizda" },
  { label: "etkinlikler", href: "/#etkinlikler", section: "etkinlikler" },
  { label: "iletişim", href: "/#iletisim", section: "iletisim" },
] as const;

export const SOCIALS = site.socials;

export const LEGAL = [
  { label: "Mesafeli Satış Sözleşmesi", href: "/yasal/mesafeli-satis-sozlesmesi" },
  { label: "Ön Bilgilendirme Formu", href: "/yasal/on-bilgilendirme-formu" },
  { label: "Gizlilik Politikası", href: "/yasal/gizlilik-politikasi" },
  { label: "KVKK Aydınlatma Metni", href: "/yasal/kvkk-aydinlatma-metni" },
  { label: "Teslimat ve İade", href: "/yasal/iade-ve-cayma" },
] as const;
