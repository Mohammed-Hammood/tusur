"use client"
import { useTranslation } from "react-i18next"
import { SideCard } from "@/components/shared/side-card"
import { Skeleton } from "@/components/shared/shadcn-ui"
import { formatCalendarDay } from "@/shared/lib/datetime"
import { useHijriFormat } from "../hooks"
import { dayFromKey, daysBetween, findNextOccurrence, hijriOnDate } from "../lib"
import { useCalendarStore, useCalendarViewStore } from "../store"

/** Today in both calendars, and the next event of the selected tradition and types. */
export function CalendarSummaryCard() {
    const { t } = useTranslation("calendar")
    const ready = useCalendarViewStore((state) => state.ready)

    return (
        <SideCard className="gap-2">
            <h2 className="text-sm font-semibold">{t("summary_title")}</h2>
            {ready ? <Summary /> : <Skeleton className="h-28 w-full" />}
        </SideCard>
    )
}

function Summary() {
    const { t, i18n } = useTranslation("calendar")
    const { formatHijri } = useHijriFormat()
    const todayKey = useCalendarViewStore((state) => state.todayKey)
    const { sunniOffset, shiaOffset, school, categories } = useCalendarStore()

    const today = dayFromKey(todayKey)
    const next = findNextOccurrence(todayKey, sunniOffset, shiaOffset, { school, categories })
    const daysLeft = next ? daysBetween(today, dayFromKey(next.dateKey)) : 0

    const rows = [
        { label: t("summary_gregorian"), value: formatCalendarDay(today, i18n.language) },
        { label: t("summary_hijri_sunni"), value: formatHijri(hijriOnDate(today, sunniOffset)) },
        { label: t("summary_hijri_shia"), value: formatHijri(hijriOnDate(today, shiaOffset)) },
    ]

    return (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            {rows.map(({ label, value }) => (
                <div key={label} className="contents">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="font-medium">{value}</dd>
                </div>
            ))}
            {next && (
                <div className="contents">
                    <dt className="text-muted-foreground">{t("summary_next_event")}</dt>
                    <dd className="font-medium">
                        {t(`event_${next.eventId}`)}
                        <span className="block font-normal text-muted-foreground">
                            {daysLeft === 0 ? t("is_today") : t("days_left", { count: daysLeft })}
                        </span>
                    </dd>
                </div>
            )}
        </dl>
    )
}
