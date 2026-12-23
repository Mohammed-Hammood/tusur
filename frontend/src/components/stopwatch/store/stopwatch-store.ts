import type { SetStateAction } from "react"
import { createPersistedStore, loadSavedData } from "@/shared/lib/persisted-store"
import { normalize } from "../lib/timers"
import { repairStopwatchData, STOPWATCH_DEFAULTS } from "../lib/saved-data"
import type { StopwatchStorageT, TimerT, TimersFiltersT } from "../types"

type StopwatchStore = Omit<StopwatchStorageT, "filters"> & {
    /** The saved filters and the page (not saved: always 1 on a new visit). */
    filters: TimersFiltersT
    /** false until the saved data is read on the client (the page shows a skeleton). */
    loaded: boolean
    load: () => void
    setTimers: (timers: TimerT[]) => void
    setFilters: (action: SetStateAction<TimersFiltersT>) => void
    markCopied: (userId: number) => void
}

/** The stopwatch of a visitor not signed in (the timers, saved on this device) and the filters of the list. */
export const useStopwatchStore = createPersistedStore<StopwatchStore, StopwatchStorageT>(
    (set, get, api) => ({
        timers: STOPWATCH_DEFAULTS.timers,
        filters: { ...STOPWATCH_DEFAULTS.filters, page: 1 },
        copiedTo: STOPWATCH_DEFAULTS.copiedTo,
        loaded: false,
        load: () => void loadSavedData(api).then(() => set({ loaded: true })),
        setTimers: (timers) => set({ timers: normalize(timers) }),
        setFilters: (action) => set({ filters: typeof action === "function" ? action(get().filters) : action }),
        markCopied: (userId) => {
            const { copiedTo } = get()
            if (!copiedTo.includes(userId)) set({ copiedTo: [...copiedTo, userId] })
        },
    }),
    {
        name: "stopwatch",
        version: 1,
        // the search is typed letter by letter
        saveDelay: 300,
        save: ({ timers, filters: { query, order, limit }, copiedTo }) => ({ timers, filters: { query, order, limit }, copiedTo }),
        repair: repairStopwatchData,
        derive: ({ filters }) => ({ filters: { ...filters, page: filters.page ?? 1 } }),
    },
)
