export const SITE_URL = "https://cybers.studio";

export const NAV = [
  { label: "ana sayfa", href: "/", section: "hero" },
  { label: "shop", href: "/shop", section: null },
  { label: "hakkımızda", href: "/#hakkimizda", section: "hakkimizda" },
  { label: "etkinlikler", href: "/#etkinlikler", section: "etkinlikler" },
  { label: "iletişim", href: "/#iletisim", section: "iletisim" },
] as const;

/** Links still holding a [placeholder] show "[yakında]" on the contact stickers (see .pipeline/TODO_ASSETS.md). */
export const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/cybers.atelier" },
  { label: "TikTok", href: "https://www.tiktok.com/@[handle]" },
  { label: "Mail", href: "mailto:[mail-adresi]" },
  { label: "Shopier", href: "https://www.shopier.com/cybersatelier" },
] as const;

export const LEGAL = [
  { label: "Mesafeli Satış Sözleşmesi", href: "/yasal/mesafeli-satis-sozlesmesi" },
  { label: "Ön Bilgilendirme Formu", href: "/yasal/on-bilgilendirme-formu" },
  { label: "KVKK Aydınlatma Metni", href: "/yasal/kvkk-aydinlatma-metni" },
  { label: "İade ve Cayma", href: "/yasal/iade-ve-cayma" },
] as const;
