"use client";

import { createContext, useContext } from "react";
import { createStore, useStore, type StoreApi } from "zustand";
import { VisitorDefaultData } from "@/shared/constants";
import { Visitor } from "@/shared/lib";
import { VisitorTypes } from "@/shared/types";

type SettingsStateTypes = VisitorTypes["settings"];

interface SettingsStore {
  settings: SettingsStateTypes;
  /** Changes one field of one section (e.g. `{ param: "sidebar", key: "isVisible", value: true }`) and saves it. */
  setSettings: (payload: { param: any; key: any; value: string | number | boolean | number[] }) => void;
  /** Replaces all the settings in the store (the caller saves them with `Visitor`). */
  replaceSettings: (payload: SettingsStateTypes) => void;
  resetSettings: () => void;
}

/**
 * One store per request on the server and one per page load in the browser, both created from the
 * same `settings` (read from the cookie on the server), so the first render is identical on both sides.
 * A module-level store would be shared by every request on the server.
 */
export const createSettingsStore = (initial: SettingsStateTypes) =>
  createStore<SettingsStore>((set, get) => ({
    settings: initial,

    setSettings({ param, key, value }) {
      const current = get().settings as any;
      const updated = { ...current, [param]: { ...current[param], [key]: value } };
      new Visitor().setSettings(updated); // localStorage + cookie
      set({ settings: updated });
    },

    replaceSettings(payload) {
      set({ settings: payload });
    },

    resetSettings() {
      const defaults = VisitorDefaultData.settings;
      new Visitor().setSettings(defaults);
      set({ settings: defaults });
    },
  }));

const SettingsStoreContext = createContext<StoreApi<SettingsStore> | null>(null);

export const SettingsStoreProvider = SettingsStoreContext.Provider;

export function useSettingsStore(): SettingsStore;
export function useSettingsStore<T>(selector: (state: SettingsStore) => T): T;
export function useSettingsStore<T>(selector?: (state: SettingsStore) => T) {
  const store = useContext(SettingsStoreContext);
  if (!store) throw new Error("useSettingsStore must be used inside <StoreProvider>");
  return useStore(store, selector ?? ((state) => state as unknown as T));
}
