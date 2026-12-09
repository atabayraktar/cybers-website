"use client";
import { useMemo } from "react";
import type { EventItem, Product, SiteContent } from "@/lib/api/types";
import { useAdminData, type AdminData } from "@/lib/store/adminSync";
import { About } from "./About";
import { Events } from "./Events";
import { Showcase } from "./Showcase";

/** Server data renders first; the admin store's copy replaces it after hydration. */
const useLive = () => useAdminData<AdminData | null>(null, (s) => s);

export function LiveShowcase({ products }: { products: Product[] }) {
  const admin = useLive();
  const list = useMemo(
    () =>
      admin
        ? admin.showcaseIds
            .map((id) => admin.products.find((p) => p.id === id && p.published))
            .filter((p) => !!p)
        : products,
    [admin, products],
  );
  return <Showcase products={list} />;
}

export function LiveAbout({ notes }: { notes: SiteContent["aboutNotes"] }) {
  return <About notes={useAdminData(notes, (s) => s.notes)} />;
}

export function LiveEvents({ events }: { events: EventItem[] }) {
  return <Events events={useAdminData(events, (s) => s.events)} />;
}
