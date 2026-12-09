"use client";
import { useEffect, useMemo, useState } from "react";
import { create } from "zustand";
import { api } from "@/lib/api";
import type { Product } from "@/lib/api/types";
import { useAccount } from "./account";
import { useAdminData } from "./adminSync";
import { useAuth } from "./auth";
import { useCart } from "./cart";
import { useFavorites } from "./favorites";

type CatalogState = { products: Product[]; load: () => void };
let started = false;
/** Client copy of the catalog so the header cart can resolve ids without a server round trip. */
export const useCatalog = create<CatalogState>((set) => ({
  products: [],
  load: () => {
    if (started) return;
    started = true;
    void api.getProducts().then((products) => set({ products }));
  },
}));

export function useCartProducts(): Product[] {
  const ids = useCart((s) => s.ids);
  const fetched = useCatalog((s) => s.products);
  const products = useAdminData(fetched, (s) => s.products);
  useEffect(() => useCatalog.getState().load(), []);
  return useMemo(
    () => ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p),
    [ids, products],
  );
}

let hydration: Promise<unknown> | null = null;
/** Rehydrates persisted stores once; returns true after the first client render finished loading them. */
export function useHydrated(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let on = true;
    hydration ??= Promise.all([
      useCart.persist.rehydrate(),
      useFavorites.persist.rehydrate(),
      useAuth.persist.rehydrate(),
      useAccount.persist.rehydrate(),
    ]);
    void hydration.then(() => on && setOk(true));
    return () => {
      on = false;
    };
  }, []);
  return ok;
}
