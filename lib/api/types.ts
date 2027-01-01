export type ProductImage = {
  src: string;
  alt: string;
  transparent: boolean;
  /** The photo's own studio backdrop, hex. The card, the frame and the product's title take it. */
  bg?: string;
};
export type Product = {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  /** TL, KDV dahil, tam TL. */
  price: number;
  /** 0 = tükendi */
  stock: number;
  sizeText: string;
  description: string;
  images: ProductImage[];
  createdAt: string;
  /** Its number on Shopier, when it was added in the panel and sent there. */
  shopierId?: string;
};
export type Category = { id: string; slug: string; name: string; order: number };
export type EventItem = {
  id: string;
  title: string;
  date: string;
  /** Last day, for events that run over several days. */
  endDate?: string;
  time?: string;
  endTime?: string;
  location: string;
  description: string;
  /** Two to four photos, shown as a pile. */
  images: string[];
  instagramUrl: string;
};
export type OrderStatus = "received" | "preparing" | "shipped" | "delivered";
export type Address = {
  id: string;
  fullName: string;
  email?: string;
  phone: string;
  city: string;
  district: string;
  line: string;
  isDefault?: boolean;
};
export type OrderItem = { productId: string; name: string; price: number; image: string };
export type Order = {
  id: string;
  number: string;
  createdAt: string;
  items: OrderItem[];
  shipping: {
    method: "standard" | "express";
    price: number;
    carrier?: string;
    trackingNo?: string;
    trackingUrl?: string;
  };
  address: Address;
  /** What the buyer wrote for the atelier. */
  note?: string;
  /** The shipment at Basit Kargo; `state` in its words. */
  cargo?: { id: string; barcode: string; state: string; returnCode?: string };
  card?: { brand: SavedCard["brand"]; last4: string };
  discount: number;
  total: number;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
};
/** A box: cm and kg. */
export type Parcel = Record<"width" | "depth" | "height" | "weight", number>;
export type CargoQuote = { code: string; name: string; price: number; days?: number };
export type SavedCard = {
  id: string;
  brand: "visa" | "mastercard" | "troy" | "amex";
  last4: string;
  holder: string;
};
/** Empty `src`: the postcard shows its placeholder. */
export type Postcard = { src: string; alt: string };
export type SocialName = "Instagram" | "TikTok" | "Mail" | "Shopier";
/** Shape of content/site.json. */
export type SiteData = {
  infoBar: { id: string; text: string; on: boolean }[];
  heroImages: { src: string; alt: string }[];
  showcaseIds: string[];
  /** The paper card in the about section. */
  about: { title: string; text: string };
  postcards: Postcard[];
  texts: { footer: string; noEvents: string; care: string };
  socials: { label: SocialName; handle: string; href: string }[];
  shipping: { freeFrom: number; standard: number };
  /** The usual box, filled in for every new shipment. */
  parcel: Parcel;
  /** `percent` off the pieces when there are at least `from` of them; 0 percent: no discount. */
  discount: { from: number; percent: number };
  seller: Record<
    | "name"
    | "brand"
    | "taxOffice"
    | "taxNo"
    | "mersis"
    | "address"
    | "phone"
    | "email"
    | "kep"
    | "chamber"
    | "chamberRules"
    | "returnAddress",
    string
  >;
  delivery: Record<"carrier" | "returnCarrier" | "dispatch" | "standard", string>;
};

/** One row of the panel's member list. */
export type Member = {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: number;
  orders: number;
  spent: number;
};
