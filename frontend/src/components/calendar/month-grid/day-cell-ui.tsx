"use client"
import { useTranslation } from "react-i18next"
import { cn } from "@/shared/lib"
import { formatCalendarDay } from "@/shared/lib/datetime"
import { EVENT_DOT_CLASS } from "../constants"
import { useHijriFormat } from "../hooks"
import { eventStyle } from "../lib"
import type { EventOccurrenceT, GridDayT, HijriDateT } from "../types"
import { MoonPhase } from "./moon-phase-ui"

type Props = {
    day: GridDayT
    hijri: HijriDateT
    events: EventOccurrenceT[]
    selected: boolean
    today: boolean
    onSelect: (key: string) => void
}

/** One day: both dates, the moon, and a dot for every kind of event. */
export function DayCell({ day, hijri, events, selected, today, onSelect }: Props) {
    const { t, i18n } = useTranslation("calendar")
    const { formatHijri, hijriMonthName } = useHijriFormat()

    const styles = [...new Set(events.map(eventStyle))]
    const more = events.length - styles.length
    const label = [formatCalendarDay(day.date, i18n.language), formatHijri(hijri), ...events.map(({ eventId }) => t(`event_${eventId}`))]

    return (
        <button
            type="button"
            onClick={() => onSelect(day.key)}
            aria-pressed={selected}
            aria-current={today ? "date" : undefined}
            aria-label={label.join(". ")}
            className={cn(
                "flex min-h-16 min-w-0 flex-col justify-between gap-1 rounded-md border border-border p-1.5 text-start transition-colors sm:min-h-20 sm:p-2",
                "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                selected ? "border-highlight bg-highlight/10" : "hover:bg-accent/60",
                today && "border-highlight",
                !day.inMonth && "opacity-45",
            )}
        >
            <span className="flex flex-col sm:flex-row sm:items-start sm:justify-between sm:gap-1">
                <span className={cn("text-sm font-semibold tabular-nums sm:text-base", (today || selected) && "font-bold", today && "underline underline-offset-4")}>
                    {day.date.getUTCDate()}
                </span>
                <span className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
                    {/* no room for the moon in the narrow cells of a phone */}
                    <span className="hidden sm:inline"><MoonPhase hijriDay={hijri.day} /></span>
                    {hijri.day === 1 && <span className="hidden max-w-16 truncate md:inline">{hijriMonthName(hijri.month)}</span>}
                    <span className="tabular-nums">{hijri.day}</span>
                </span>
            </span>
            {styles.length > 0 && (
                <span className="flex flex-wrap items-center gap-1">
                    {styles.map((style) => <span key={style} className={cn("size-2 rounded-full", EVENT_DOT_CLASS[style])} />)}
                    {more > 0 && <span className="text-xs leading-none text-muted-foreground">+{more}</span>}
                </span>
            )}
        </button>
    )
}
