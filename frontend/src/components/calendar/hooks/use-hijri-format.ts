"use client"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import type { HijriDateT } from "../types"

/** Hijri dates in words. The names of the months are in calendar.json. */
export function useHijriFormat() {
    const { t } = useTranslation("calendar")

    return useMemo(() => {
        const hijriMonthName = (month: number) => t(`hijri_month_${month}`)
        const formatHijri = ({ day, month, year }: HijriDateT) => t("hijri_date_format", { day, month: hijriMonthName(month), year })
        const formatMonth = ({ month, year }: HijriDateT) => t("hijri_month_year", { month: hijriMonthName(month), year })
        /** A Gregorian month covers parts of two Hijri months (rarely one or three). */
        const formatHijriRange = (from: HijriDateT, to: HijriDateT) =>
            from.year === to.year && from.month === to.month
                ? formatMonth(from)
                : t("hijri_range", { start: formatMonth(from), end: formatMonth(to) })
        return { hijriMonthName, formatHijri, formatHijriRange }
    }, [t])
}
