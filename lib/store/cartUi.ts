import { create } from "zustand";

type CartUi = {
  open: boolean;
  nonce: number;
  show: () => void;
  hide: () => void;
  toggle: () => void;
};

/** Dropdown visibility. `nonce` restarts the auto-close timer on every add. */
export const useCartUi = create<CartUi>((set) => ({
  open: false,
  nonce: 0,
  show: () => set((s) => ({ open: true, nonce: s.nonce + 1 })),
  hide: () => set({ open: false }),
  toggle: () => set((s) => ({ open: !s.open, nonce: s.nonce + 1 })),
}));
