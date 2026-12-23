import { create } from "zustand";
import { DEFAULT_MIN_LENGTH, MAX_HISTORY } from "../constants";
import { settingsSchema } from "../lib/schema";
import type { HistoryItem, PasswordStrengthSettings } from "../types";

interface PasswordStrengthState {
    settings: PasswordStrengthSettings;
    history: HistoryItem[];
    setSettings: (patch: Partial<PasswordStrengthSettings>) => void;
    addHistory: (item: Omit<HistoryItem, "id" | "checkedAt">) => void;
    clearHistory: () => void;
}

// Not persisted on purpose: nothing about the passwords ever touches the device's storage.
export const usePasswordStrengthStore = create<PasswordStrengthState>((set) => ({
    settings: { minLength: DEFAULT_MIN_LENGTH, checkBreaches: true },
    history: [],
    setSettings: (patch) =>
        set((state) => {
            const parsed = settingsSchema.safeParse({ ...state.settings, ...patch });
            return parsed.success ? { settings: parsed.data } : state;
        }),
    addHistory: (item) =>
        set((state) => ({
            history: [{ ...item, id: crypto.randomUUID(), checkedAt: Date.now() }, ...state.history].slice(0, MAX_HISTORY),
        })),
    clearHistory: () => set({ history: [] }),
}));
