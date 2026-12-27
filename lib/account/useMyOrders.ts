"use client";
import { useEffect, useState } from "react";
import type { Order } from "@/lib/api/types";

/** The signed-in member's orders, asked again every time the tab opens. */
export function useMyOrders() {
  const [state, setState] = useState<{ orders?: Order[]; error?: string }>({});
  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/hesap/siparisler", { signal: ctrl.signal })
      .then(async (r) => {
        const data = await r.json();
        setState(r.ok ? { orders: data.orders } : { error: data.error });
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setState({ error: "Siparişler alınamadı. Tekrar dene." });
      });
    return () => ctrl.abort();
  }, []);
  return state;
}
