import { create } from "zustand";

type CartUi = {
  open: boolean;
  /** Opened by adding a product, so it closes itself; opened by hand it stays until dismissed. */
  auto: boolean;
  nonce: number;
  show: () => void;
  hide: () => void;
  toggle: () => void;
};

/** Dropdown visibility. `nonce` restarts the auto-close timer on every add. */
export const useCartUi = create<CartUi>((set) => ({
  open: false,
  auto: false,
  nonce: 0,
  show: () => set((s) => ({ open: true, auto: true, nonce: s.nonce + 1 })),
  hide: () => set({ open: false }),
  toggle: () => set((s) => ({ open: !s.open, auto: false, nonce: s.nonce + 1 })),
}));
