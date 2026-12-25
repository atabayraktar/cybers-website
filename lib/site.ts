export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://cybers.studio";

export const NAV = [
  { label: "ana sayfa", href: "/", section: "hero" },
  { label: "shop", href: "/shop", section: null },
  { label: "hakkımızda", href: "/#hakkimizda", section: "hakkimizda" },
  { label: "etkinlikler", href: "/#etkinlikler", section: "etkinlikler" },
  { label: "iletişim", href: "/#iletisim", section: "iletisim" },
] as const;

export const SOCIALS = [
  {
    label: "Instagram",
    handle: "@cybers.atelier",
    href: "https://www.instagram.com/cybers.atelier",
  },
  { label: "TikTok", handle: "@cybers.atelier", href: "https://www.tiktok.com/@cybers.atelier" },
  { label: "Mail", handle: "cybersatelier\n@gmail.com", href: "mailto:cybersatelier@gmail.com" },
  { label: "Shopier", handle: "/cybersatelier", href: "https://www.shopier.com/cybersatelier" },
] as const;

export const LEGAL = [
  { label: "Mesafeli Satış Sözleşmesi", href: "/yasal/mesafeli-satis-sozlesmesi" },
  { label: "Ön Bilgilendirme Formu", href: "/yasal/on-bilgilendirme-formu" },
  { label: "Gizlilik Politikası", href: "/yasal/gizlilik-politikasi" },
  { label: "KVKK Aydınlatma Metni", href: "/yasal/kvkk-aydinlatma-metni" },
  { label: "Teslimat ve İade", href: "/yasal/iade-ve-cayma" },
] as const;
