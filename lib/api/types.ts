export type ProductImage = { src: string; alt: string; transparent: boolean };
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
  published: boolean;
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
  card?: { brand: SavedCard["brand"]; last4: string };
  total: number;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
};
export type SavedCard = {
  id: string;
  brand: "visa" | "mastercard" | "troy" | "amex";
  last4: string;
  holder: string;
};
export type SiteContent = {
  infoBar: string[];
  heroImages: { src: string; alt: string }[];
  showcaseProductIds: string[];
  about: SiteData["about"];
  postcards: Postcard[];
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

export interface Api {
  getProducts(): Promise<Product[]>;
  getProduct(slug: string): Promise<Product | null>;
  getCategories(): Promise<Category[]>;
  getEvents(): Promise<EventItem[]>;
  getOrders(): Promise<Order[]>;
  getContent(): Promise<SiteContent>;
}
