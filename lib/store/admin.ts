import { create } from "zustand";
import type { Product } from "@/lib/api/types";
import type { AdminData, PublishState } from "@/lib/admin/types";
import { findProblem } from "@/lib/admin/validate";

export async function adminFetch<T>(path: string, body?: unknown): Promise<T> {
  const r = await fetch(`/api/admin/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "content-type": "application/json", "x-cybers-admin": "1" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({ error: "Panel sunucusu yanıt vermedi." }));
  if (!r.ok) throw new Error(j.error);
  return j as T;
}

const KEYS = ["products", "categories", "events", "site"] as const;

type AdminState = {
  /** What is on disk. */
  saved: AdminData | null;
  /** What the panel shows, edits included. */
  draft: AdminData | null;
  instagram: string[];
  busy: boolean;
  error: string;
  publish: PublishState;
  load: () => Promise<void>;
  patch: (p: Partial<AdminData>) => void;
  patchSite: (p: Partial<AdminData["site"]>) => void;
  patchProduct: (id: string, p: Partial<Product>) => void;
  reset: () => void;
  save: () => Promise<boolean>;
  startPublish: () => Promise<void>;
  pollPublish: () => Promise<void>;
};

/** Edits stay in memory until "kaydet" writes them to /content. */
export const useAdmin = create<AdminState>()((set, get) => ({
  saved: null,
  draft: null,
  instagram: [],
  busy: false,
  error: "",
  publish: { state: "idle", step: "" },
  load: async () => {
    if (get().draft) return;
    try {
      const { data, instagram } = await adminFetch<{ data: AdminData; instagram: string[] }>(
        "icerik",
      );
      set({ saved: data, draft: data, instagram, error: "" });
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
      const changed = Object.fromEntries(
        KEYS.filter((k) => draft[k] !== saved[k]).map((k) => [k, draft[k]]),
      );
      const { data } = await adminFetch<{ data: AdminData }>("icerik", changed);
      // keep whatever was typed while the request was on its way
      set((s) => ({ saved: data, draft: s.draft === draft ? data : s.draft, busy: false }));
      return true;
    } catch (e) {
      set({ busy: false, error: (e as Error).message });
      return false;
    }
  },
  startPublish: async () => {
    if (isDirty(get()) && !(await get().save())) return;
    try {
      set({ publish: await adminFetch<PublishState>("yayinla", {}), error: "" });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },
  pollPublish: async () => {
    try {
      set({ publish: await adminFetch<PublishState>("yayinla") });
    } catch {
      // the dev server may be busy building; the next poll will tell
    }
  },
}));

export const isDirty = (s: Pick<AdminState, "draft" | "saved">) =>
  !!s.draft && !!s.saved && KEYS.some((k) => s.draft![k] !== s.saved![k]);
