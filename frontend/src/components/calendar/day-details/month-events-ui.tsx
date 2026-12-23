"use client"
import { useTranslation } from "react-i18next"
import { useCalendarViewStore } from "../store"
import type { EventOccurrenceT } from "../types"
import { EventRow } from "./event-row-ui"

/** Every event of the month on the screen. A click selects its day. */
export function CalendarMonthEvents({ events }: { events: EventOccurrenceT[] }) {
    const { t } = useTranslation("calendar")
    const ready = useCalendarViewStore((state) => state.ready)
    const goToKey = useCalendarViewStore((state) => state.goToKey)

    if (!ready) return null

    return (
        <section className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4 text-card-foreground">
            <h2 className="text-lg font-semibold">{t("month_events_title")}</h2>
            {events.length > 0 ? (
                <ul className="flex flex-col">
                    {events.map((occurrence) => <EventRow key={occurrence.key} occurrence={occurrence} onSelect={goToKey} />)}
                </ul>
            ) : (
                <p className="text-sm text-muted-foreground">{t("no_events_month")}</p>
            )}
        </section>
    )
}
