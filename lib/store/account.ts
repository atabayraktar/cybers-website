import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Address, Order, OrderStatus, SavedCard } from "@/lib/api/types";
import { orders as seedOrders } from "@/lib/api/mock/orders";

type AccountState = {
  addresses: Address[];
  cards: SavedCard[];
  orders: Order[];
  saveAddress: (a: Omit<Address, "id"> & { id?: string }) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  addCard: (c: Omit<SavedCard, "id">) => void;
  removeCard: (id: string) => void;
  placeOrder: (o: Order) => void;
  setOrderStatus: (id: string, status: OrderStatus) => void;
  setTracking: (id: string, carrier: string, trackingNo: string) => void;
};

const uid = (p: string) =>
  `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/** Mock "backend": addresses, cards (brand + last4 only) and orders live in localStorage. */
export const useAccount = create<AccountState>()(
  persist(
    (set) => ({
      addresses: [],
      cards: [],
      orders: seedOrders,
      saveAddress: (a) =>
        set((s) => {
          const id = a.id ?? uid("a");
          const next = { ...a, id, isDefault: a.isDefault || s.addresses.length === 0 };
          const rest = s.addresses
            .filter((x) => x.id !== id)
            .map((x) => (next.isDefault ? { ...x, isDefault: false } : x));
          return { addresses: [...rest, next] };
        }),
      removeAddress: (id) => set((s) => ({ addresses: s.addresses.filter((x) => x.id !== id) })),
      setDefaultAddress: (id) =>
        set((s) => ({ addresses: s.addresses.map((x) => ({ ...x, isDefault: x.id === id })) })),
      addCard: (c) => set((s) => ({ cards: [...s.cards, { ...c, id: uid("c") }] })),
      removeCard: (id) => set((s) => ({ cards: s.cards.filter((x) => x.id !== id) })),
      placeOrder: (o) => set((s) => ({ orders: [o, ...s.orders] })),
      setOrderStatus: (id, status) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === id
              ? {
                  ...o,
                  status,
                  statusHistory: [...o.statusHistory, { status, at: new Date().toISOString() }],
                }
              : o,
          ),
        })),
      setTracking: (id, carrier, trackingNo) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === id ? { ...o, shipping: { ...o.shipping, carrier, trackingNo } } : o,
          ),
        })),
    }),
    { name: "cybers-account", skipHydration: true },
  ),
);
