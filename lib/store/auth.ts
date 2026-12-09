import { create } from "zustand";
import { persist } from "zustand/middleware";

export type User = { name: string; email: string; phone: string };
type AuthState = {
  user: User | null;
  /** Mock: any email/password is accepted. */
  login: (email: string, name?: string) => void;
  signup: (name: string, email: string) => void;
  logout: () => void;
  update: (patch: Partial<User>) => void;
};

const nameFrom = (email: string) => email.split("@")[0] || "cybers";

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (email, name) => set({ user: { name: name ?? nameFrom(email), email, phone: "" } }),
      signup: (name, email) => set({ user: { name, email, phone: "" } }),
      logout: () => set({ user: null }),
      update: (patch) => set((s) => (s.user ? { user: { ...s.user, ...patch } } : s)),
    }),
    { name: "cybers-auth", skipHydration: true },
  ),
);
