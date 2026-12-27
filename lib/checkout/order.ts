import type { Order, Product, SavedCard } from "@/lib/api/types";
import { shippingFee, subtotal } from "@/lib/cart/calc";
import type { AddressInput } from "./validate";

export function buildOrder(args: {
  products: Product[];
  address: AddressInput;
  card?: Pick<SavedCard, "brand" | "last4">;
  count: number;
}): Order {
  const { products, address, card, count } = args;
  const sub = subtotal(products.map((p) => p.price));
  const price = shippingFee(sub);
  const at = new Date().toISOString();
  return {
    id: `o${Date.now().toString(36)}`,
    number: `CY-${String(count + 1).padStart(4, "0")}`,
    createdAt: at,
    items: products.map((p) => ({
      productId: p.id,
      name: p.name,
      price: p.price,
      image: p.images[0]?.src ?? "/placeholders/product.svg",
    })),
    shipping: { method: "standard", price },
    address: { ...address, id: "checkout" },
    card: card && { brand: card.brand, last4: card.last4 },
    total: sub + price,
    status: "received",
    statusHistory: [{ status: "received", at }],
  };
}
