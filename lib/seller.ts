import type { SiteData } from "@/lib/api/types";

/**
 * The shop's legal identity, filled in from the admin panel (ayarlar). Shown in the legal documents
 * only, never on the home page (owner's decision). A value in [brackets] is still missing and shows
 * up as such; do not deploy for the iyzico review while any are left. An empty value hides its row.
 * Label / value rows for the seller block of the legal documents.
 */
export const sellerRows = (SELLER: SiteData["seller"]): [label: string, value: string][] =>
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
