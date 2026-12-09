import type { Order } from "../types";

const address = {
  id: "a1",
  fullName: "[ad soyad]",
  phone: "[telefon]",
  city: "[il]",
  district: "[ilçe]",
  line: "[açık adres]",
  postalCode: "[posta kodu]",
};

export const orders: Order[] = [
  {
    id: "o1",
    number: "CY-0001",
    createdAt: "2026-11-20T10:00:00.000Z",
    items: [
      {
        productId: "p1",
        name: '"Wrinkled" Bardak',
        price: 500,
        image: "/placeholders/product.svg",
      },
    ],
    shipping: {
      method: "standard",
      price: 60,
      carrier: "[kargo firması]",
      trackingNo: "[takip no]",
      trackingUrl: "#",
    },
    address,
    total: 560,
    status: "shipped",
    statusHistory: [
      { status: "received", at: "2026-11-20T10:00:00.000Z" },
      { status: "preparing", at: "2026-11-21T09:00:00.000Z" },
      { status: "shipped", at: "2026-11-22T09:00:00.000Z" },
    ],
  },
];
