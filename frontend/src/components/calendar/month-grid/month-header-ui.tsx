"use client"
import { useTranslation } from "react-i18next"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/shared/shadcn-ui"
import { formatCalendarDay } from "@/shared/lib/datetime"
import { CALENDAR_MAX_YEAR, CALENDAR_MIN_YEAR } from "../constants"
import { useDisplayOffset, useHijriFormat } from "../hooks"
import { hijriOnDate, utcDate } from "../lib"
import { useCalendarViewStore } from "../store"

/** The Gregorian month, the Hijri months it covers, and the buttons of the previous and the next month. */
export function MonthHeader() {
    const { t, i18n } = useTranslation("calendar")
    const offset = useDisplayOffset()
    const { formatHijriRange } = useHijriFormat()
    const year = useCalendarViewStore((state) => state.year)
    const month0 = useCalendarViewStore((state) => state.month0)
    const shiftMonth = useCalendarViewStore((state) => state.shiftMonth)

    const first = utcDate(year, month0, 1)
    const last = utcDate(year, month0 + 1, 0)

    return (
        <div className="flex items-center justify-between gap-3">
            <div className="min-w-0" aria-live="polite">
                <h2 className="text-xl font-semibold first-letter:uppercase">{formatCalendarDay(first, i18n.language, "month_year")}</h2>
                <p className="text-sm text-muted-foreground">{formatHijriRange(hijriOnDate(first, offset), hijriOnDate(last, offset))}</p>
            </div>
            <div className="flex shrink-0 gap-1">
                <Button type="button" variant="outline" size="icon" disabled={year === CALENDAR_MIN_YEAR && month0 === 0} onClick={() => shiftMonth(-1)} aria-label={t("prev_month")}>
                    <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
                </Button>
                <Button type="button" variant="outline" size="icon" disabled={year === CALENDAR_MAX_YEAR && month0 === 11} onClick={() => shiftMonth(1)} aria-label={t("next_month")}>
                    <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
                </Button>
            </div>
        </div>
    )
}
