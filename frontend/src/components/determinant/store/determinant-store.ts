import { createPersistedStore } from "@/shared/lib/persisted-store"
import { DETERMINANT_HISTORY_LIMIT, DETERMINANT_MAX_SIZE, DETERMINANT_MIN_SIZE } from "../constants"
import type { DeterminantHistoryItemT, DeterminantStorageT } from "../types"

type DeterminantStore = DeterminantStorageT & {
    setSize: (size: number) => void
    /** Newest first; the same matrix twice in a row is saved once. Returns the history. */
    addHistory: (item: Pick<DeterminantHistoryItemT, "size" | "values" | "result">) => DeterminantHistoryItemT[]
    removeHistory: (id: string) => DeterminantHistoryItemT[]
    clearHistory: () => DeterminantHistoryItemT[]
}

const isHistoryItem = (item: unknown): item is DeterminantHistoryItemT => {
    if (!item || typeof item !== "object") return false
    const it = item as Partial<DeterminantHistoryItemT>
    return typeof it.id === "string" && typeof it.created === "string" && Number.isInteger(it.size)
        && Array.isArray(it.values) && it.values.every(v => typeof v === "string") && typeof it.result === "number" && Number.isFinite(it.result)
}

/** The determinant's matrix size and history, saved on this device under `wot:determinant` (see `createPersistedStore`). */
export const useDeterminantStore = createPersistedStore<DeterminantStore, DeterminantStorageT>(
    (set, get) => ({
        size: 3,
        history: [],
        setSize: (size) => set({ size }),
        addHistory: (item) => {
            const { history } = get()
            const last = history[0]
            if (last && last.size === item.size && last.values.join("|") === item.values.join("|")) return history
            const next = [{ ...item, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, created: new Date().toISOString() }, ...history].slice(0, DETERMINANT_HISTORY_LIMIT)
            set({ history: next })
            return next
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
        name: "determinant",
        version: 1,
        save: ({ size, history }) => ({ size, history }),
        repair: (saved) => {
            const s = (saved && typeof saved === "object" ? saved : {}) as { size?: unknown; history?: unknown }
            const size = Number(s.size)
            return {
                size: Number.isInteger(size) && size >= DETERMINANT_MIN_SIZE && size <= DETERMINANT_MAX_SIZE ? size : 3,
                history: (Array.isArray(s.history) ? s.history : []).filter(isHistoryItem).slice(0, DETERMINANT_HISTORY_LIMIT),
            }
        },
    },
)
