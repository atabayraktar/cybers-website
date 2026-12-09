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
  time?: string;
  location: string;
  description: string;
  image?: string;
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
  postalCode: string;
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
  aboutNotes: { who: string; text: string }[];
};

export interface Api {
  getProducts(): Promise<Product[]>;
  getProduct(slug: string): Promise<Product | null>;
  getCategories(): Promise<Category[]>;
  getEvents(): Promise<EventItem[]>;
  getOrders(): Promise<Order[]>;
  getContent(): Promise<SiteContent>;
}
