import { createPersistedStore } from "@/shared/lib/persisted-store"
import { TSP_HISTORY_LIMIT } from "../constants"
import type { TSPMatrixTypes } from "../types"

/** What is saved on this device (under `wot:tsp`): the last calculations. */
type TspStorageT = { matrices: TSPMatrixTypes[] }

type TspStore = TspStorageT & {
    /** Saves a calculation (the same matrix is not added twice: its result and time are refreshed). Returns the list, newest first. */
    saveMatrix: (item: Pick<TSPMatrixTypes, "matrix_values" | "final_path" | "minimum_cost" | "cities_number">) => TSPMatrixTypes[]
    removeMatrix: (id: string) => TSPMatrixTypes[]
    clearMatrices: () => void
}

const newestFirst = (list: TSPMatrixTypes[]) => [...list].sort((a, b) => new Date(b.updated).getTime() - new Date(a.updated).getTime())

const numbers = (value: unknown): value is number[] => Array.isArray(value) && value.every(n => typeof n === "number" && Number.isFinite(n))
const isMatrix = (item: unknown): item is TSPMatrixTypes => {
    if (!item || typeof item !== "object") return false
    const it = item as Partial<TSPMatrixTypes>
    return typeof it.id === "string" && typeof it.created === "string" && typeof it.updated === "string"
        && Array.isArray(it.matrix_values) && it.matrix_values.every(v => typeof v === "string")
        && numbers(it.final_path) && typeof it.minimum_cost === "number" && Number.isInteger(it.cities_number)
}

export const useTspStore = createPersistedStore<TspStore, TspStorageT>(
    (set, get) => ({
        matrices: [],
        saveMatrix: ({ matrix_values, final_path, minimum_cost, cities_number }) => {
            const now = new Date().toUTCString()
            const matrices = get().matrices
            const key = JSON.stringify(matrix_values)
            const existing = matrices.find(item => JSON.stringify(item.matrix_values) === key)
            const next = newestFirst(existing
                ? matrices.map(item => item.id === existing.id ? { ...item, final_path, minimum_cost, cities_number, updated: now } : item)
                : [...matrices, { id: `${Date.now()}`, updated: now, created: now, matrix_values, cities_number, final_path, minimum_cost }],
            ).slice(0, TSP_HISTORY_LIMIT)
            set({ matrices: next })
            return next
        },
        removeMatrix: (id) => {
            const matrices = get().matrices.filter(item => item.id !== id)
            set({ matrices })
            return matrices
        },
        clearMatrices: () => set({ matrices: [] }),
    }),
    {
        name: "tsp",
        version: 1,
        save: ({ matrices }) => ({ matrices }),
        repair: (saved) => {
            const list = (saved as Partial<TspStorageT> | null)?.matrices
            return { matrices: newestFirst((Array.isArray(list) ? list : []).filter(isMatrix)).slice(0, TSP_HISTORY_LIMIT) }
        },
    },
)
