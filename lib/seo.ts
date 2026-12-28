import type { Category, EventItem, Product, SiteData } from "@/lib/api/types";
import { formatTL } from "@/lib/cart/calc";
import { SITE_URL } from "@/lib/site";

export const BRAND = "cyber's studio";
export const HOME_TITLE = "cyber's studio | El yapımı seramik, Çanakkale";
export const HOME_DESCRIPTION =
  "Çanakkale'de Ekin ve Ata'nın seramik atölyesi. Tek parça, el yapımı seramik bardak, kupa, kase, vazo ve charm'lar. Aynısından ikinci bir tane yok.";

const abs = (path: string) => new URL(path, SITE_URL).href;
const ORG_ID = `${SITE_URL}/#atelier`;

/** For <script type="application/ld+json">: escapes "<" so no text can close the tag. */
export const ldJson = (data: unknown) => ({
  __html: JSON.stringify(data).replace(/</g, "\\u003c"),
});

/** How each category reads in titles and search results, by category id. */
const CATEGORY_TEXT: Record<string, { title: string; description: string; kind: string }> = {
  bardak: {
    title: "El yapımı seramik bardaklar",
    description: "Elde şekillendirilmiş, tek parça seramik bardaklar.",
    kind: "el yapımı seramik bardak",
  },
  kupa: {
    title: "El yapımı seramik kupalar",
    description: "Kahve ve çay için elde şekillendirilmiş, tek parça seramik kupalar.",
    kind: "el yapımı seramik kupa",
  },
  kase: {
    title: "El yapımı seramik kase ve tabaklar",
    description: "Elde şekillendirilmiş, tek parça seramik kaseler ve tabaklar.",
    kind: "el yapımı seramik",
  },
  charm: {
    title: "El yapımı charm'lar",
    description: "Polimer kil ve seramikten, her biri tek parça, el yapımı charm'lar.",
    kind: "el yapımı charm",
  },
  slugs: {
    title: "El yapımı seramik slug'lar",
    description: "Atölyenin sümüklü böcekleri: tek parça, el yapımı seramik slug'lar.",
    kind: "el yapımı seramik slug",
  },
  kulluk: {
    title: "El yapımı seramik küllükler",
    description: "Elde şekillendirilmiş, tek parça seramik küllükler.",
    kind: "el yapımı seramik küllük",
  },
  sus: {
    title: "El yapımı seramik vazo ve süsler",
    description: "Elde şekillendirilmiş, tek parça seramik vazolar ve süs objeleri.",
    kind: "el yapımı seramik",
  },
};
export const categoryText = (c: Category) =>
  CATEGORY_TEXT[c.id] ?? {
    title: `El yapımı ${c.name.toLocaleLowerCase("tr")}`,
    description: `Tek parça, el yapımı ${c.name.toLocaleLowerCase("tr")}.`,
    kind: "el yapımı",
  };
export const categoryPath = (c: Category) => `/shop/kategori/${c.slug}`;

/** Product names carry quotes on the site ("Donuts" Bardak); search results read better without. */
export const plainName = (p: Product) => p.name.replace(/["“”]/g, "").trim();

/** Built only from facts on the product: kind, size, note, price. */
export function productDescription(p: Product, c?: Category) {
  const kind = c ? categoryText(c).kind : "el yapımı";
  return [
    `${plainName(p)}: tek parça, ${kind}`,
    p.sizeText,
    p.description.replace(/\s*\(ikinci görsel\)/, ""),
    p.stock > 0 ? formatTL(p.price) : "Tükendi",
    "Çanakkale'de cyber's studio'da üretildi",
  ]
    .map((s) => s.trim().replace(/\.$/, ""))
    .filter(Boolean)
    .join(". ")
    .concat(".");
}

export const SHARE_IMAGE = "/og/logo.jpg";
/**
 * Link preview for WhatsApp, LinkedIn, Instagram, X. Products show their own
 * photo (scripts/build-images.mjs), every other page only the logo, small enough to survive a square crop. Chat apps cache it by address, so give the file a
 * new name when it changes. Pages set the whole object: Next does not merge it with the layout's.
 */
export const share = (
  url: string,
  { title = HOME_TITLE, description = HOME_DESCRIPTION, image = SHARE_IMAGE } = {},
) => ({
  type: "website" as const,
  siteName: BRAND,
  locale: "tr_TR",
  url,
  title,
  description,
  images: [{ url: image, width: 1200, height: 630, type: "image/jpeg", alt: title }],
});

const place = {
  "@type": "PostalAddress",
  addressLocality: "Çanakkale",
  addressCountry: "TR",
};

export const homeLd = (events: EventItem[], site: SiteData) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "OnlineStore",
      "@id": ORG_ID,
      name: BRAND,
      alternateName: ["cybers studio", "cybers atelier", "<cyber's>", "ceramic.exe"],
      url: SITE_URL,
      logo: abs("/apple-icon.png"),
      image: abs(SHARE_IMAGE),
      description: site.about.text,
      email: site.seller.email,
      address: place,
      areaServed: "TR",
      founder: [
        { "@type": "Person", name: "Ekin" },
        { "@type": "Person", name: "Ata" },
      ],
      knowsAbout: ["seramik", "polimer kil", "el yapımı obje", "linol baskı"],
      sameAs: site.socials.map((s) => s.href).filter((h) => h.startsWith("http")),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#site`,
      name: BRAND,
      url: SITE_URL,
      inLanguage: "tr",
      publisher: { "@id": ORG_ID },
    },
    ...events.map((e) => ({
      "@type": "Event",
      name: e.title,
      description: e.description,
      startDate: e.time ? `${e.date}T${e.time}:00+03:00` : e.date,
      endDate: e.endTime ? `${e.endDate || e.date}T${e.endTime}:00+03:00` : e.endDate || e.date,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@type": "Place", name: e.location, address: place },
      image: e.images.map(abs),
    })),
  ],
});

const crumbs = (items: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: abs(path),
  })),
});

export const listLd = (products: Product[], title: string, path: string) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: title,
      url: abs(path),
      inLanguage: "tr",
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: products.length,
        itemListElement: products.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: abs(`/shop/${p.slug}`),
          name: plainName(p),
        })),
      },
    },
    crumbs(
      path === "/shop"
        ? [["shop", "/shop"]]
        : [
            ["shop", "/shop"],
            [title, path],
          ],
    ),
  ],
});

export const productLd = (p: Product, c?: Category) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Product",
      name: plainName(p),
      description: productDescription(p, c),
      sku: p.id,
      category: c?.name,
      image: p.images.map((i) => abs(i.src)),
      brand: { "@type": "Brand", name: BRAND },
      offers: {
        "@type": "Offer",
        url: abs(`/shop/${p.slug}`),
        priceCurrency: "TRY",
        price: p.price,
        itemCondition: "https://schema.org/NewCondition",
        availability: `https://schema.org/${p.stock > 0 ? "InStock" : "SoldOut"}`,
        seller: { "@type": "Organization", "@id": ORG_ID, name: BRAND },
        // as in the legal texts: 14 days, return postage on the seller with the named carrier
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: "TR",
          returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: 14,
          returnMethod: "https://schema.org/ReturnByMail",
          returnFees: "https://schema.org/FreeReturn",
        },
      },
    },
    crumbs([
      ["shop", "/shop"],
      ...(c ? [[categoryText(c).title, categoryPath(c)] as [string, string]] : []),
      [plainName(p), `/shop/${p.slug}`],
    ]),
  ],
});
