"use client";
import { useSearchParams } from "next/navigation";
import { Thanks } from "./Thanks";

/** Reads the order id in the browser so the page itself can be static. */
export function ThanksFromUrl() {
  const q = useSearchParams();
  return <Thanks orderId={q.get("siparis") ?? undefined} failed={q.has("hata")} />;
}
