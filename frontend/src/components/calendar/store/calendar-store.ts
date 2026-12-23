import { createPersistedStore } from "@/shared/lib/persisted-store"
import { EVENT_CATEGORIES } from "../constants"
import { calendarDefaults, clampOffset, repairCalendarData } from "../lib/saved-data"
import type { CalendarSchoolT, CalendarStorageT, EventCategoryT, SchoolFilterT, WeekStartT } from "../types"

type CalendarStore = CalendarStorageT & {
    /** Reads the saved data (after mounting, so the server and the first render match). */
    load: () => Promise<void>
    setSchool: (school: SchoolFilterT) => void
    /** The last selected category stays selected: the list is never filtered down to nothing. */
    toggleCategory: (category: EventCategoryT) => void
    setWeekStart: (weekStart: WeekStartT) => void
    setOffset: (school: CalendarSchoolT, value: number) => void
    resetFilters: () => void
}

/** The settings and the filters of the calendar, saved on this device under `wot:calendar` (see `createPersistedStore`). */
export const useCalendarStore = createPersistedStore<CalendarStore, CalendarStorageT>(
    (set, get, api) => ({
        ...calendarDefaults(),
        load: async () => {
            if (!api.persist.hasHydrated()) await api.persist.rehydrate()
        },
        setSchool: (school) => set({ school }),
        toggleCategory: (category) => {
            const { categories } = get()
            const next = EVENT_CATEGORIES.filter((item) => (item === category ? !categories.includes(item) : categories.includes(item)))
            if (next.length) set({ categories: next })
        },
        setWeekStart: (weekStart) => set({ weekStart }),
        setOffset: (school, value) =>
            set(school === "shia" ? { shiaOffset: clampOffset(value) } : { sunniOffset: clampOffset(value) }),
        resetFilters: () => {
            const { school, categories } = calendarDefaults()
            set({ school, categories })
        },
    }),
    {
        name: "calendar",
        version: 1,
        save: ({ sunniOffset, shiaOffset, weekStart, school, categories }) => ({ sunniOffset, shiaOffset, weekStart, school, categories }),
        repair: repairCalendarData,
    },
)
