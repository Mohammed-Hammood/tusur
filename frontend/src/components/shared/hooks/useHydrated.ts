"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * `false` during SSR and the first hydration pass, `true` afterwards.
 * Use it to gate UI that reads persisted (localStorage) Zustand state so the
 * server and client markup match.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
