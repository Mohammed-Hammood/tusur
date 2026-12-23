import { createPersistedStore } from "@/shared/lib/persisted-store"
import { UNIT_CONVERTER_DEFAULTS, repairUnitConverterData, withUnitHistoryItem } from "../lib/saved-data"
import type { UnitConverterSettingsT, UnitConverterStorageT, UnitHistoryItemT } from "../types"

type UnitConverterStore = UnitConverterStorageT & {
    setSettings: (settings: UnitConverterSettingsT) => void
    addHistory: (item: Omit<UnitHistoryItemT, "id" | "created">) => UnitHistoryItemT[]
    removeHistory: (id: string) => UnitHistoryItemT[]
    clearHistory: () => UnitHistoryItemT[]
}

/** The unit converter's settings and history, saved on this device under `wot:unit-converter` (see `createPersistedStore`). */
export const useUnitConverterStore = createPersistedStore<UnitConverterStore, UnitConverterStorageT>(
    (set, get) => ({
        ...UNIT_CONVERTER_DEFAULTS,
        setSettings: ({ category, value, decimals, pairs }) => set({ category, value, decimals, pairs }),
        addHistory: (item) => {
            const history = withUnitHistoryItem(get().history, item)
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
        name: "unit-converter",
        version: 1,
        save: ({ category, value, decimals, pairs, history }) => ({ category, value, decimals, pairs, history }),
        repair: repairUnitConverterData,
    },
)
