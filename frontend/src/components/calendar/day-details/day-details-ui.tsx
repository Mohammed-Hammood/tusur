"use client"
import { useTranslation } from "react-i18next"
import { formatCalendarDay } from "@/shared/lib/datetime"
import { useDisplayOffset, useHijriFormat } from "../hooks"
import { dayFromKey, hijriOnDate } from "../lib"
import { useCalendarStore, useCalendarViewStore } from "../store"
import type { EventOccurrenceT } from "../types"
import { EventRow } from "./event-row-ui"

/** The selected day: its dates and its events. */
export function CalendarDayDetails({ byDay }: { byDay: Map<string, EventOccurrenceT[]> }) {
    const { t, i18n } = useTranslation("calendar")
    const { formatHijri } = useHijriFormat()
    const offset = useDisplayOffset()
    const { school, sunniOffset, shiaOffset } = useCalendarStore()
    const selectedKey = useCalendarViewStore((state) => state.selectedKey)

    if (!selectedKey) return null

    const day = dayFromKey(selectedKey)
    const events = byDay.get(selectedKey) ?? []
    // the two traditions can count the month differently: both dates are shown then
    const hijriDates =
        school === "all" && sunniOffset !== shiaOffset
            ? [
                t("hijri_by_school", { school: t("school_sunni"), date: formatHijri(hijriOnDate(day, sunniOffset)) }),
                t("hijri_by_school", { school: t("school_shia"), date: formatHijri(hijriOnDate(day, shiaOffset)) }),
            ]
            : [formatHijri(hijriOnDate(day, offset))]

    return (
        <section aria-live="polite" className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4 text-card-foreground">
            <h2 className="text-lg font-semibold first-letter:uppercase">{formatCalendarDay(day, i18n.language)}</h2>
            <div className="text-sm text-muted-foreground">
                {hijriDates.map((line) => <p key={line}>{line}</p>)}
            </div>
            {events.length > 0 ? (
                <ul className="flex flex-col">
                    {events.map((occurrence) => <EventRow key={occurrence.key} occurrence={occurrence} />)}
                </ul>
            ) : (
                <p className="text-sm text-muted-foreground">{t("no_events_day")}</p>
            )}
        </section>
    )
}
