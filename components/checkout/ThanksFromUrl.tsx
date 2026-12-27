"use client";
import { useSearchParams } from "next/navigation";
import { Thanks } from "./Thanks";

/** Reads the order id / payment token in the browser so the page itself can be static. */
export function ThanksFromUrl() {
  const q = useSearchParams();
  return (
    <Thanks orderId={q.get("siparis") ?? undefined} paymentToken={q.get("odeme") ?? undefined} />
  );
}
