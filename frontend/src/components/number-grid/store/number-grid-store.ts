import { createPersistedStore, repairPositiveNumbers } from "@/shared/lib/persisted-store"

/** What is saved on this device (under `wot:number-grid`): the chosen size and mode, and the best time (ms) per level ("5-classic"). */
export type NumberGridStorageT = { size: number | null; mode: string | null; best: Record<string, number> }

type NumberGridStore = NumberGridStorageT & {
    setSettings: (settings: { size: number; mode: string }) => void
    /** Saves `ms` as the best time of `key` when it beats it. Returns the best times. */
    recordTime: (key: string, ms: number) => Record<string, number>
}

export const useNumberGridStore = createPersistedStore<NumberGridStore, NumberGridStorageT>(
    (set, get) => ({
        size: null,
        mode: null,
        best: {},
        setSettings: ({ size, mode }) => set({ size, mode }),
        recordTime: (key, ms) => {
            const { best } = get()
            if (best[key] !== undefined && best[key] <= ms) return best
            const next = { ...best, [key]: ms }
            set({ best: next })
            return next
        },
    }),
    {
        name: "number-grid",
        version: 1,
        save: ({ size, mode, best }) => ({ size, mode, best }),
        repair: (saved) => {
            const s = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof NumberGridStorageT, unknown>>
            return {
                size: typeof s.size === "number" ? s.size : null,
                mode: typeof s.mode === "string" ? s.mode : null,
                best: repairPositiveNumbers(s.best),
            }
        },
    },
)
