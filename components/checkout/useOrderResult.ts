"use client";
import { useEffect, useState } from "react";
import type { Order } from "@/lib/api/types";
import { useCart } from "@/lib/store/cart";

export type OrderResult = Pick<Order, "number" | "items" | "discount" | "total"> & { status: string };
type State = { status: "loading" | "missing" } | { status: "found"; order: OrderResult };

/** Asks the server how the order ended; what was bought leaves the cart. */
export function useOrderResult(id: string | undefined): State {
  const [state, setState] = useState<State>({ status: id ? "loading" : "missing" });
  useEffect(() => {
    if (!id) return;
    const ctrl = new AbortController();
    fetch(`/api/siparis?id=${encodeURIComponent(id)}`, { signal: ctrl.signal })
      .then(async (r) => {
        if (!r.ok) return setState({ status: "missing" });
        const order = (await r.json()) as OrderResult;
        if (!["pending", "expired", "refund"].includes(order.status)) {
          await useCart.persist.rehydrate();
          order.items.forEach((i) => useCart.getState().remove(i.productId));
        }
        setState({ status: "found", order });
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setState({ status: "missing" });
      });
    return () => ctrl.abort();
  }, [id]);
  return state;
}
