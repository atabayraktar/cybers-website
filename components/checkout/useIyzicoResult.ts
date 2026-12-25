"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Product, SavedCard } from "@/lib/api/types";
import { buildOrder } from "@/lib/checkout/order";
import { clearPending, readPending } from "@/lib/checkout/pending";
import { useAccount } from "@/lib/store/account";
import { useCart } from "@/lib/store/cart";
import { useCatalog } from "@/lib/store/catalog";

type Result = { ok: boolean; basketId?: string; card?: Pick<SavedCard, "brand" | "last4">; message?: string };
export type IyzicoState = { status: "idle" | "checking" } | { status: "failed"; message: string };

/**
 * After iyzico redirects back with a form token: ask the server how the payment ended and, if it
 * was paid, turn the pending checkout into an order and clear the cart (once, even under StrictMode).
 */
export function useIyzicoResult(token: string | undefined): IyzicoState {
  const router = useRouter();
  const [state, setState] = useState<IyzicoState>({ status: token ? "checking" : "idle" });
  const ran = useRef(false);

  useEffect(() => {
    if (!token || ran.current) return;
    ran.current = true;
    (async () => {
      const r = (await fetch(`/api/odeme/iyzico/sonuc?token=${encodeURIComponent(token)}`)
        .then((x) => x.json())
        .catch(() => ({ ok: false, message: "Bağlantı hatası." }))) as Result;
      const pending = readPending();
      if (!r.ok || !pending || pending.basketId !== r.basketId)
        return setState({ status: "failed", message: r.message ?? "Ödeme doğrulanamadı." });
      useCatalog.getState().load();
      const all = await waitForProducts();
      const products = pending.ids
        .map((id) => all.find((p) => p.id === id))
        .filter((p): p is Product => !!p);
      const order = buildOrder({
        products,
        address: pending.address,
        method: pending.method,
        card: r.card,
        count: useAccount.getState().orders.length,
      });
      useAccount.getState().placeOrder(order);
      useCart.setState({ ids: [] });
      clearPending();
      router.replace(`/odeme/tamamlandi?siparis=${order.id}`);
    })();
  }, [token, router]);

  return state;
}

function waitForProducts(): Promise<Product[]> {
  const now = useCatalog.getState().products;
  if (now.length) return Promise.resolve(now);
  return new Promise((res) => {
    const off = useCatalog.subscribe((s) => {
      if (s.products.length) {
        off();
        res(s.products);
      }
    });
  });
}
