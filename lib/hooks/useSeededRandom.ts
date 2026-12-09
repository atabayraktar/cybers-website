"use client";
import { useMemo, useSyncExternalStore } from "react";
import { mulberry32 } from "@/lib/theme/seed";

const subscribe = () => () => {};
const clientSeed = () => Number(document.documentElement.dataset.seed ?? 0);

/** Seeded RNG from <html data-seed>. Server snapshot is 0, so use it for canvas/effects, not for SSR markup. */
export function useSeededRandom(salt = 0): () => number {
  const seed = useSyncExternalStore(subscribe, clientSeed, () => 0);
  return useMemo(() => mulberry32(seed + salt * 2654435761), [seed, salt]);
}
