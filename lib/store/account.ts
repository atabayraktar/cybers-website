import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Order, OrderStatus } from "@/lib/api/types";

type OrdersState = {
  orders: Order[];
  placeOrder: (o: Order) => void;
  setOrderStatus: (id: string, status: OrderStatus) => void;
  setTracking: (id: string, carrier: string, trackingNo: string) => void;
};

/** Orders of the test checkout (`next dev`), in this browser only, until orders live in the database. */
export const useAccount = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [],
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
    { name: "cybers-orders", skipHydration: true },
  ),
);
