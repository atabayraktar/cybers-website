import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Category, EventItem, Product, SiteContent } from "@/lib/api/types";
import { categories } from "@/lib/api/mock/categories";
import { content } from "@/lib/api/mock/content";
import { events } from "@/lib/api/mock/events";
import { products } from "@/lib/api/mock/products";
import { useAccount } from "./account";

/** Mock credentials from env (client-bundled on purpose: no real security here). */
const EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? "admin@cybers.test";
const PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD ?? "cybers-admin";

export type InfoItem = { id: string; text: string; on: boolean };
type Data = {
  products: Product[];
  categories: Category[];
  infoBar: InfoItem[];
  heroImages: SiteContent["heroImages"];
  showcaseIds: string[];
  notes: SiteContent["aboutNotes"];
  events: EventItem[];
};
type AdminState = Data & {
  session: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  patch: (p: Partial<Data>) => void;
  saveProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
};

/** Mock admin "database" in localStorage. TODO polish: public site does not read from it yet. */
export const useAdmin = create<AdminState>()(
  persist(
    (set) => ({
      session: false,
      products,
      categories,
      infoBar: content.infoBar.map((text, i) => ({ id: `i${i}`, text, on: true })),
      heroImages: content.heroImages,
      showcaseIds: content.showcaseProductIds.slice(0, 4),
      notes: content.aboutNotes,
      events,
      login: (email, password) => {
        const ok = email === EMAIL && password === PASSWORD;
        if (ok) set({ session: true });
        return ok;
      },
      logout: () => set({ session: false }),
      patch: (p) => set(p),
      saveProduct: (p) =>
        set((s) => ({
          products: s.products.some((x) => x.id === p.id)
            ? s.products.map((x) => (x.id === p.id ? p : x))
            : [...s.products, p],
        })),
      deleteProduct: (id) => set((s) => ({ products: s.products.filter((x) => x.id !== id) })),
    }),
    {
      name: "cybers-admin",
      skipHydration: true,
      version: 3,
      // v2: "Ekin Ece" is now just "Ekin". v3: real Shopier catalogue + Instagram hero photos replace the mock data.
      migrate: (old, from) => {
        const s = old as Partial<AdminState>;
        const next = {
          ...s,
          notes: s.notes?.map((n) => (n.who === "Ekin Ece" ? { ...n, who: "Ekin" } : n)),
        };
        if (from < 3) Object.assign(next, { products, heroImages: content.heroImages });
        return next as AdminState;
      },
    },
  ),
);

export function useAdminHydrated(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let on = true;
    void Promise.all([useAdmin.persist.rehydrate(), useAccount.persist.rehydrate()]).then(
      () => on && setOk(true),
    );
    return () => {
      on = false;
    };
  }, []);
  return ok;
}
