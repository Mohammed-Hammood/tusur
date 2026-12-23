import { create } from "zustand"
import { localDateKey } from "@/shared/lib/datetime"
import { CALENDAR_MAX_YEAR, CALENDAR_MIN_YEAR } from "../constants"
import { dayFromKey, yearOfKey } from "../lib/days"

type CalendarViewStore = {
    /** False until the visitor's own "today" is known (the server and the first render show a skeleton). */
    ready: boolean
    todayKey: string
    /** The month on the screen. */
    year: number
    month0: number
    selectedKey: string
    query: string
    /** Opens the calendar on today. */
    init: () => void
    goToToday: () => void
    /** Selects a day and shows its month. */
    goToKey: (key: string) => void
    shiftMonth: (delta: number) => void
    setQuery: (query: string) => void
}

const inRange = (year: number) => year >= CALENDAR_MIN_YEAR && year <= CALENDAR_MAX_YEAR

const viewOf = (key: string) => {
    const day = dayFromKey(key)
    return { year: day.getUTCFullYear(), month0: day.getUTCMonth(), selectedKey: key }
}

/** What the calendar shows now. Kept only in memory: every visit starts on today. */
export const useCalendarViewStore = create<CalendarViewStore>()((set, get) => ({
    ready: false,
    todayKey: "",
    year: 0,
    month0: 0,
    selectedKey: "",
    query: "",
    init: () => {
        const todayKey = localDateKey(new Date())
        set({ ready: true, todayKey, query: "", ...viewOf(todayKey) })
    },
    goToToday: () => set(viewOf(get().todayKey)),
    goToKey: (key) => {
        if (inRange(yearOfKey(key))) set(viewOf(key))
    },
    shiftMonth: (delta) => {
        const total = get().year * 12 + get().month0 + delta
        const year = Math.floor(total / 12)
        if (inRange(year)) set({ year, month0: total - year * 12 })
    },
    setQuery: (query) => set({ query }),
}))
