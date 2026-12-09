export type LegalDoc = {
  slug: string;
  title: string;
  sections: { heading: string; body: string }[];
};

// Placeholder texts. Real texts and company details: see .pipeline/TODO_ASSETS.md (Legal).
const seller =
  "Satıcı: [firma adı], [adres], vergi dairesi / no: [vergi bilgisi], iletişim: [mail-adresi].";
const ph = "[Bu bölümün metni hukuki danışmandan gelecek.]";

export const legalDocs: LegalDoc[] = [
  {
    slug: "mesafeli-satis-sozlesmesi",
    title: "Mesafeli Satış Sözleşmesi",
    sections: [
      { heading: "Taraflar", body: `${seller} Alıcı: sipariş sırasında bildirilen kişi.` },
      { heading: "Konu", body: ph },
      { heading: "Teslimat ve ödeme", body: ph },
    ],
  },
  {
    slug: "on-bilgilendirme-formu",
    title: "Ön Bilgilendirme Formu",
    sections: [
      { heading: "Satıcı bilgileri", body: seller },
      { heading: "Ürün ve fiyat bilgisi", body: ph },
      { heading: "Cayma hakkı", body: ph },
    ],
  },
  {
    slug: "kvkk-aydinlatma-metni",
    title: "KVKK Aydınlatma Metni",
    sections: [
      { heading: "Veri sorumlusu", body: seller },
      { heading: "İşlenen veriler ve amaçlar", body: ph },
      { heading: "Haklarınız", body: ph },
    ],
  },
  {
    slug: "iade-ve-cayma",
    title: "İade ve Cayma",
    sections: [
      { heading: "İade koşulları", body: ph },
      { heading: "Cayma hakkının kullanımı", body: ph },
      { heading: "İletişim", body: seller },
    ],
  },
];

export const getLegalDoc = (slug: string) => legalDocs.find((d) => d.slug === slug);
