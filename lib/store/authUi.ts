import { create } from "zustand";

export type AuthTab = "login" | "signup" | "forgot" | "sent" | "reset";
export type ProfileTab = "info" | "addresses" | "cards" | "orders";

type UiState = {
  auth: AuthTab | null;
  /** Runs once, right after the user logs in through the open auth modal. */
  after: (() => void) | null;
  profile: ProfileTab | null;
  legal: string | null;
  openAuth: (tab?: AuthTab, after?: () => void) => void;
  setAuthTab: (tab: AuthTab) => void;
  closeAuth: () => void;
  openProfile: (tab?: ProfileTab) => void;
  setProfileTab: (tab: ProfileTab) => void;
  closeProfile: () => void;
  openLegal: (slug: string) => void;
  closeLegal: () => void;
};

/** Which account modal is open and in which state. Entry points: header, favorites, checkout, thanks. */
export const useAuthUi = create<UiState>((set) => ({
  auth: null,
  after: null,
  profile: null,
  legal: null,
  openAuth: (tab = "login", after) => set({ auth: tab, after: after ?? null }),
  setAuthTab: (tab) => set({ auth: tab }),
  closeAuth: () => set({ auth: null, after: null }),
  openProfile: (tab = "info") => set({ profile: tab }),
  setProfileTab: (tab) => set({ profile: tab }),
  closeProfile: () => set({ profile: null }),
  openLegal: (slug) => set({ legal: slug }),
  closeLegal: () => set({ legal: null }),
}));
