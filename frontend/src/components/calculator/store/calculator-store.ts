import { createPersistedStore } from "@/shared/lib/persisted-store"
import { CALCULATOR_HISTORY_LIMIT } from "../constants"
import type { CalculatorHistoryItemT, CalculatorStorageTypes } from "../types"

type CalculatorStore = CalculatorStorageTypes & {
    /** Newest first; the same calculation twice in a row is saved once. Returns the history. */
    addHistory: (item: Pick<CalculatorHistoryItemT, "expression" | "result" | "mode">) => CalculatorHistoryItemT[]
    removeHistory: (id: string) => CalculatorHistoryItemT[]
    clearHistory: () => CalculatorHistoryItemT[]
    setMemory: (memory: string) => void
    setSettings: (settings: Partial<CalculatorStorageTypes["settings"]>) => void
}

const DEFAULT_SETTINGS: CalculatorStorageTypes["settings"] = { mode: "standard", angle: "deg" }

const isHistoryItem = (item: unknown): item is CalculatorHistoryItemT => {
    if (!item || typeof item !== "object") return false
    const it = item as Partial<CalculatorHistoryItemT>
    return typeof it.id === "string" && typeof it.created === "string" && typeof it.expression === "string"
        && typeof it.result === "string" && (it.mode === "standard" || it.mode === "scientific")
}

/** The calculator's history, memory and settings, saved on this device under `wot:calculator` (see `createPersistedStore`). */
export const useCalculatorStore = createPersistedStore<CalculatorStore, CalculatorStorageTypes>(
    (set, get) => ({
        history: [],
        memory: "0",
        settings: DEFAULT_SETTINGS,
        addHistory: (item) => {
            const { history } = get()
            const last = history[0]
            if (last && last.expression === item.expression && last.result === item.result) return history
            const next = [{ ...item, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, created: new Date().toISOString() }, ...history].slice(0, CALCULATOR_HISTORY_LIMIT)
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
        setMemory: (memory) => set({ memory }),
        setSettings: (settings) => set(state => ({ settings: { ...state.settings, ...settings } })),
    }),
    {
        name: "calculator",
        version: 1,
        save: ({ history, memory, settings }) => ({ history, memory, settings }),
        repair: (saved) => {
            const s = (saved && typeof saved === "object" ? saved : {}) as { history?: unknown; memory?: unknown; settings?: { mode?: unknown; angle?: unknown } }
            return {
                history: (Array.isArray(s.history) ? s.history : []).filter(isHistoryItem).slice(0, CALCULATOR_HISTORY_LIMIT),
                memory: typeof s.memory === "string" && s.memory !== "" && Number.isFinite(Number(s.memory)) ? s.memory : "0",
                settings: {
                    mode: s.settings?.mode === "scientific" ? "scientific" : DEFAULT_SETTINGS.mode,
                    angle: s.settings?.angle === "rad" ? "rad" : DEFAULT_SETTINGS.angle,
                },
            }
        },
    },
)
