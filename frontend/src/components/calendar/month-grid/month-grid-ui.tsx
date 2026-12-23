"use client"
import { useTranslation } from "react-i18next"
import { Skeleton } from "@/components/shared/shadcn-ui"
import { weekdayName } from "@/shared/lib/datetime"
import { useDisplayOffset } from "../hooks"
import { hijriOnDate } from "../lib"
import { useCalendarStore, useCalendarViewStore } from "../store"
import type { EventOccurrenceT, GridDayT } from "../types"
import { DayCell } from "./day-cell-ui"
import { MonthHeader } from "./month-header-ui"

type Props = {
    grid: GridDayT[]
    byDay: Map<string, EventOccurrenceT[]>
}

const NO_EVENTS: EventOccurrenceT[] = []

/** The month on the screen. A skeleton until today's date of the visitor is known. */
export function CalendarMonth({ grid, byDay }: Props) {
    const { i18n } = useTranslation("calendar")
    const offset = useDisplayOffset()
    const weekStart = useCalendarStore((state) => state.weekStart)
    const ready = useCalendarViewStore((state) => state.ready)
    const todayKey = useCalendarViewStore((state) => state.todayKey)
    const selectedKey = useCalendarViewStore((state) => state.selectedKey)
    const goToKey = useCalendarViewStore((state) => state.goToKey)

    if (!ready) return <Skeleton className="h-[32rem] w-full rounded-lg" />

    return (
        <section className="flex flex-col gap-3 rounded-lg border border-border bg-card p-2 text-card-foreground sm:p-4">
            <MonthHeader />
            <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 7 }, (_, index) => (
                    // January 1, 2023 is a Sunday
                    <span key={index} className="truncate py-1 text-center text-xs font-medium text-muted-foreground sm:text-sm">
                        {weekdayName(new Date(2023, 0, 1 + weekStart + index), i18n.language)}
                    </span>
                ))}
                {grid.map((day) => (
                    <DayCell
                        key={day.key}
                        day={day}
                        hijri={hijriOnDate(day.date, offset)}
                        events={byDay.get(day.key) ?? NO_EVENTS}
                        selected={day.key === selectedKey}
                        today={day.key === todayKey}
                        onSelect={goToKey}
                    />
                ))}
            </div>
        </section>
    )
}
