import { create } from "zustand";
import { persist } from "zustand/middleware";
import { post, type Answer } from "@/lib/account/client";
import type { Account, User } from "@/lib/account/types";
import type { Address } from "@/lib/api/types";

type AuthState = {
  user: User | null;
  addresses: Address[];
  /** Runs an account action and shows the account it answers with. Returns the problem, if any. */
  act: (action: string, body?: object) => Promise<string | undefined>;
  /** Asks the server who is signed in; only for visitors who signed in here before. */
  refresh: () => Promise<void>;
  logout: () => Promise<string | undefined>;
  /** Needs the password; the server deletes the member and everything about them. */
  remove: (password: string) => Promise<string | undefined>;
};

const nobody = { user: null, addresses: [] };

/**
 * The session is an HttpOnly cookie that scripts can not read. Only the member's name, mail and phone are
 * remembered here, so the header is right at once; the server has the last word (refresh).
 */
export const useAuth = create<AuthState>()(
  persist(
    (set, get) => {
      const end = async (r: Promise<Answer<object>>) => {
        const { error } = await r;
        if (!error) set(nobody);
        return error;
      };
      return {
        ...nobody,
        act: async (action, body) => {
          const { data, error } = await post(action, body);
          if (data) set({ user: data.user, addresses: data.addresses });
          return error;
        },
        refresh: async () => {
          if (!get().user) return;
          const r = await fetch("/api/hesap").catch(() => null);
          if (r?.status === 401) set(nobody);
          else if (r?.ok) {
            const { user, addresses } = (await r.json()) as Account;
            set({ user, addresses });
          }
        },
        logout: () => end(post<object>("cikis")),
        remove: (password) => end(post<object>("hesap-sil", { password })),
      };
    },
    {
      name: "cybers-uye",
      skipHydration: true,
      partialize: (s) => ({ user: s.user }),
      onRehydrateStorage: () => (s) => {
        // left over from the version that kept a pretend account in the browser
        localStorage.removeItem("cybers-auth");
        localStorage.removeItem("cybers-account");
        void s?.refresh();
      },
    },
  ),
);
