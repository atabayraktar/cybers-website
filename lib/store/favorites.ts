import { create } from "zustand";
import { persist } from "zustand/middleware";

type FavState = {
  ids: string[];
  /** Last product added (not persisted): drives the sticker burst on its heart. */
  burst: { id: string; n: number } | null;
  toggle: (id: string) => void;
  /** Add only, used by the pending action after login. */
  add: (id: string) => void;
};

export const useFavorites = create<FavState>()(
  persist(
    (set, get) => ({
      ids: [],
      burst: null,
      toggle: (id) => {
        const has = get().ids.includes(id);
        set((s) => ({
          ids: has ? s.ids.filter((x) => x !== id) : [...s.ids, id],
          burst: has ? s.burst : { id, n: (s.burst?.n ?? 0) + 1 },
        }));
        if (!has) setTimeout(() => set({ burst: null }), 800);
      },
      add: (id) => !get().ids.includes(id) && get().toggle(id),
    }),
    { name: "cybers-favorites", skipHydration: true, partialize: (s) => ({ ids: s.ids }) },
  ),
);
