"use client";
import { useEffect, useState } from "react";
import { useAdmin } from "./admin";

let pending: Promise<unknown> | null = null;
export type AdminData = ReturnType<typeof useAdmin.getState>;

/**
 * Public site reads the admin store: the server value (mock or API) renders first so hydration
 * matches, then the persisted admin copy takes over after the store is rehydrated on the client.
 */
export function useAdminData<T>(server: T, pick: (s: AdminData) => T): T {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    pending ??= useAdmin.persist.rehydrate();
    void Promise.resolve(pending).then(() => on && setReady(true));
    return () => {
      on = false;
    };
  }, []);
  const live = useAdmin(pick);
  return ready ? live : server;
}
