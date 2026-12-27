import { create } from "zustand";
import type { Product } from "@/lib/api/types";
import type { AdminData, Changes } from "@/lib/admin/types";
import { findProblem } from "@/lib/admin/validate";

export async function adminFetch<T>(path: string, body?: unknown): Promise<T> {
  const r = await fetch(`/api/admin/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({ error: "Panel sunucusu yanıt vermedi." }));
  if (r.status === 401) useAdmin.setState({ out: true });
  if (!r.ok) throw new Error(j.error);
  return j as T;
}

/** Only the differences travel, so nothing else in the shop is overwritten. */
export function changesBetween(saved: AdminData, draft: AdminData): Changes {
  const was = new Map(saved.products.map((p) => [p.id, p]));
  const left = new Set(draft.products.map((p) => p.id));
  const changes: Changes = {
    products: draft.products
      .filter((p) => was.get(p.id) !== p)
      .map((product) => ({ product, wasStock: was.get(product.id)?.stock ?? 0 })),
    removed: saved.products.filter((p) => !left.has(p.id)).map((p) => p.id),
  };
  if (draft.categories !== saved.categories) changes.categories = draft.categories;
  if (draft.events !== saved.events) changes.events = draft.events;
  if (draft.site !== saved.site) changes.site = draft.site;
  return changes;
}

const KEYS = ["products", "categories", "events", "site"] as const;

type AdminState = {
  /** Nobody is signed in to the panel; null: as the server said when the page opened. */
  out: boolean | null;
  leave: () => Promise<void>;
  /** What is in the database. */
  saved: AdminData | null;
  /** What the panel shows, edits included. */
  draft: AdminData | null;
  instagram: string[];
  busy: boolean;
  error: string;
  load: () => Promise<void>;
  patch: (p: Partial<AdminData>) => void;
  patchSite: (p: Partial<AdminData["site"]>) => void;
  patchProduct: (id: string, p: Partial<Product>) => void;
  reset: () => void;
  save: () => Promise<boolean>;
};

/** Edits stay in memory until "kaydet" puts them on the site. */
export const useAdmin = create<AdminState>()((set, get) => ({
  out: null,
  leave: async () => {
    await adminFetch("giris/cikis", {});
    set({ out: true, saved: null, draft: null });
  },
  saved: null,
  draft: null,
  instagram: [],
  busy: false,
  error: "",
  load: async () => {
    if (get().draft) return set({ out: false });
    try {
      const { data, instagram } = await adminFetch<{ data: AdminData; instagram: string[] }>(
        "icerik",
      );
      set({ saved: data, draft: data, instagram, error: "", out: false });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },
  patch: (p) => set((s) => (s.draft ? { draft: { ...s.draft, ...p }, error: "" } : s)),
  patchSite: (p) => {
    const d = get().draft;
    if (d) get().patch({ site: { ...d.site, ...p } });
  },
  patchProduct: (id, p) => {
    const d = get().draft;
    if (d) get().patch({ products: d.products.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  },
  reset: () => set((s) => ({ draft: s.saved, error: "" })),
  save: async () => {
    const { draft, saved, busy } = get();
    if (!draft || !saved || busy) return false;
    const problem = findProblem(draft);
    if (problem) {
      set({ error: problem });
      return false;
    }
    set({ busy: true, error: "" });
    try {
      const changed = changesBetween(saved, draft);
      const { data } = await adminFetch<{ data: AdminData }>("icerik", changed);
      // keep whatever was typed while the request was on its way
      set((s) => ({ saved: data, draft: s.draft === draft ? data : s.draft, busy: false }));
      return true;
    } catch (e) {
      set({ busy: false, error: (e as Error).message });
      return false;
    }
  },
}));

export const isDirty = (s: Pick<AdminState, "draft" | "saved">) =>
  !!s.draft && !!s.saved && KEYS.some((k) => s.draft![k] !== s.saved![k]);
