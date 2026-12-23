"use client"
import { useTranslation } from "react-i18next"
import { Badge } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib"
import { formatCalendarDay } from "@/shared/lib/datetime"
import { EVENT_DOT_CLASS } from "../constants"
import { useHijriFormat } from "../hooks"
import { dayFromKey, eventStyle, yearsSince } from "../lib"
import type { EventOccurrenceT } from "../types"

type Props = {
    occurrence: EventOccurrenceT
    /** In the list of the month: shows the date, and the row opens its day. */
    onSelect?: (dateKey: string) => void
}

/** One event: its name, the year it happened, the tradition that marks it. */
export function EventRow({ occurrence, onSelect }: Props) {
    const { t, i18n } = useTranslation("calendar")
    const { formatHijri } = useHijriFormat()
    const { eventId, dateKey, category, school, hijri, ahYear, year, approximate } = occurrence

    const since = yearsSince(occurrence)
    const origin = ahYear ? t("origin_ah", { year: ahYear }) : year
    const details = [
        onSelect && formatCalendarDay(dayFromKey(dateKey), i18n.language, "day_month"),
        onSelect && hijri && formatHijri(hijri),
        origin,
        since ? t("years_since", { count: since }) : undefined,
    ].filter(Boolean)

    const content = (
        <>
            <span className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", EVENT_DOT_CLASS[eventStyle(occurrence)])} aria-hidden />
            <span className="flex min-w-0 flex-col gap-1">
                <span className="font-medium">{t(`event_${eventId}`)}</span>
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                    {details.map((detail) => <span key={String(detail)}>{detail}</span>)}
                    {category === "islamic" && <Badge variant="outline">{t(`school_${school}`)}</Badge>}
                    {approximate && <Badge variant="outline">{t("approximate")}</Badge>}
                </span>
            </span>
        </>
    )

    return (
        <li>
            {onSelect ? (
                <button
                    type="button"
                    onClick={() => onSelect(dateKey)}
                    className="flex w-full gap-3 rounded-md p-2 text-start transition-colors hover:bg-accent/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {content}
                </button>
            ) : (
                <div className="flex gap-3 p-2">{content}</div>
            )}
        </li>
    )
}
