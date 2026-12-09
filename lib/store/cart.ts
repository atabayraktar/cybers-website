import { create } from "zustand";
import { persist } from "zustand/middleware";

type CartState = {
  ids: string[];
  add: (id: string) => void;
  remove: (id: string) => void;
  has: (id: string) => boolean;
};

/** Unique pieces: no quantity. Rehydrate manually on the client to avoid hydration mismatch. */
export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      ids: [],
      add: (id) => set((s) => (s.ids.includes(id) ? s : { ids: [...s.ids, id] })),
      remove: (id) => set((s) => ({ ids: s.ids.filter((x) => x !== id) })),
      has: (id) => get().ids.includes(id),
    }),
    { name: "cybers-cart", skipHydration: true },
  ),
);
