"use client";
import { useSyncExternalStore } from "react";
const subscribe = () => () => {};
/** true only on the client after hydration (avoids SSR/CSR mismatches for local data). */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
