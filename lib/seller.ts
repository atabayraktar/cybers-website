/**
 * The shop's legal identity: the ONLY place to fill it in. Shown in
 * the legal documents only, never on the home page (owner's decision). A value in [brackets] is
 * still missing and shows up as such; do not deploy for the iyzico review while any are left.
 */
export const SELLER = {
  /** Sole trader: ad soyad. Company: full ticaret unvanı. */
  name: "[ad soyad / ticaret unvanı]",
  brand: "cyber's atelier",
  taxOffice: "[vergi dairesi]",
  taxNo: "[vergi kimlik no]",
  /** Only merchants (tacir) have one; leave "" for esnaf and the row disappears. */
  mersis: "",
  address: "[açık adres, ilçe / il]",
  phone: "[telefon]",
  email: "cybersatelier@gmail.com",
  kep: "[KEP adresi]",
  chamber: "[bağlı olunan meslek odası]",
  /** Where the chamber publishes its professional rules, e.g. its website. */
  chamberRules: "[odanın web sitesi]",
  /** Returns go here; often the same as `address`. */
  returnAddress: "[iade adresi]",
} as const;

export const DELIVERY = {
  carrier: "[kargo firması]",
  /** The law wants the return carrier named; returns through it are free for the customer. */
  returnCarrier: "[iade kargo firması ve anlaşma kodu]",
  dispatch: "1-3 gün",
  /** Delivery time once shipped; the checkout hides it while it is in [brackets]. */
  standard: "[standart kargo teslim süresi]",
  express: "[hızlı kargo teslim süresi]",
} as const;

/** Label / value rows for the seller block of the legal documents. */
export const sellerRows = (): [label: string, value: string][] =>
  (
    [
      ["Satıcı", SELLER.name],
      ["İşletme adı", SELLER.brand],
      ["Vergi dairesi / no", `${SELLER.taxOffice} / ${SELLER.taxNo}`],
      ["MERSİS no", SELLER.mersis],
      ["Adres", SELLER.address],
      ["Telefon", SELLER.phone],
      ["E-posta", SELLER.email],
      ["KEP", SELLER.kep],
      ["Meslek odası", SELLER.chamber],
      ["Meslek kuralları", SELLER.chamberRules],
    ] as [string, string][]
  ).filter(([, v]) => v !== "");
