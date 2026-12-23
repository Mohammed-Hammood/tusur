"use client"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { buildMonthGrid, dayKey, filterOccurrences, getYearOccurrences, utcDate } from "../lib"
import { useCalendarStore, useCalendarViewStore } from "../store"
import type { EventOccurrenceT, GridDayT } from "../types"

export type MonthEventsT = {
    /** The days on the screen. */
    grid: GridDayT[]
    /** Filtered events of every day on the screen. */
    byDay: Map<string, EventOccurrenceT[]>
    /** Filtered events of the month itself. */
    monthEvents: EventOccurrenceT[]
}

/** The days of the month on the screen and their events. Empty until the page is ready. */
export function useMonthEvents(): MonthEventsT {
    const { t } = useTranslation("calendar")
    const { sunniOffset, shiaOffset, school, categories, weekStart } = useCalendarStore()
    const ready = useCalendarViewStore((state) => state.ready)
    const year = useCalendarViewStore((state) => state.year)
    const month0 = useCalendarViewStore((state) => state.month0)
    const query = useCalendarViewStore((state) => state.query)

    const grid = useMemo(() => (ready ? buildMonthGrid(year, month0, weekStart) : []), [ready, year, month0, weekStart])

    return useMemo(() => {
        // the first and the last week can belong to another year
        const years = [...new Set(grid.map((day) => day.date.getUTCFullYear()))]
        const all = years.flatMap((item) => getYearOccurrences(item, sunniOffset, shiaOffset))
        const filtered = filterOccurrences(all, { school, categories, query }, (id) => t(`event_${id}`))

        const byDay = new Map<string, EventOccurrenceT[]>()
        for (const occurrence of filtered) {
            byDay.set(occurrence.dateKey, [...(byDay.get(occurrence.dateKey) ?? []), occurrence])
        }

        const month = dayKey(utcDate(year, month0, 1)).slice(0, 7)
        return { grid, byDay, monthEvents: filtered.filter((occurrence) => occurrence.dateKey.startsWith(month)) }
    }, [grid, year, month0, sunniOffset, shiaOffset, school, categories, query, t])
}
