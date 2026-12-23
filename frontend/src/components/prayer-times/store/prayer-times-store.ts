import { createPersistedStore } from "@/shared/lib/persisted-store"
import { PRAYER_TIMES_HISTORY_LIMIT } from "../constants"
import type { PrayerTimesFiltersT, PrayerTimesHistoryItemT } from "../types"

/** What is saved on this device (under `wot:prayer-times`): the filters and the last searches (newest first). */
type PrayerTimesStorageT = { country: string | null; city: string | null; method: number; history: PrayerTimesHistoryItemT[] }

type PrayerTimesStore = PrayerTimesStorageT & {
    setFilters: (filters: { country: string | null; city: string | null; method: number }) => void
    /** The same filters are saved once: searching them again moves them to the top. Returns the history. */
    addHistory: (filters: PrayerTimesFiltersT) => PrayerTimesHistoryItemT[]
    removeHistory: (id: string) => PrayerTimesHistoryItemT[]
    clearHistory: () => PrayerTimesHistoryItemT[]
}

const text = (value: unknown): string | null => (typeof value === "string" && value ? value : null)
const isHistoryItem = (item: unknown): item is PrayerTimesHistoryItemT => {
    if (!item || typeof item !== "object") return false
    const it = item as Partial<PrayerTimesHistoryItemT>
    return typeof it.id === "string" && typeof it.created === "string" && !!text(it.country) && !!text(it.city) && Number.isInteger(it.method)
}

export const usePrayerTimesStore = createPersistedStore<PrayerTimesStore, PrayerTimesStorageT>(
    (set, get) => ({
        country: null,
        city: null,
        method: 0,
        history: [],
        setFilters: ({ country, city, method }) => set({ country, city, method }),
        addHistory: ({ country, city, method }) => {
            const history = [
                { country, city, method, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, created: new Date().toISOString() },
                ...get().history.filter(item => !(item.country === country && item.city === city && item.method === method)),
            ].slice(0, PRAYER_TIMES_HISTORY_LIMIT)
            set({ history })
            return history
        },
        removeHistory: (id) => {
            const history = get().history.filter(item => item.id !== id)
            set({ history })
            return history
        },
        clearHistory: () => {
            set({ history: [] })
            return []
        },
    }),
    {
        name: "prayer-times",
        version: 1,
        save: ({ country, city, method, history }) => ({ country, city, method, history }),
        repair: (saved) => {
            const s = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof PrayerTimesStorageT, unknown>>
            return {
                country: text(s.country),
                city: text(s.city),
                method: typeof s.method === "number" && Number.isInteger(s.method) && s.method >= 0 ? s.method : 0,
                history: (Array.isArray(s.history) ? s.history : []).filter(isHistoryItem).slice(0, PRAYER_TIMES_HISTORY_LIMIT),
            }
        },
    },
)
