"use client"
import { useTranslation } from "react-i18next"
import { buildIcs, downloadIcs, filterOccurrences, getYearOccurrences } from "../lib"
import { useCalendarStore, useCalendarViewStore } from "../store"
import { useHijriFormat } from "./use-hijri-format"

/** Downloads the events of the year on the screen (with the tradition and type filters) as an .ics file. */
export function useExportYear(): () => void {
    const { t } = useTranslation("calendar")
    const { formatHijri } = useHijriFormat()

    return () => {
        const { sunniOffset, shiaOffset, school, categories } = useCalendarStore.getState()
        const { year } = useCalendarViewStore.getState()
        const events = filterOccurrences(getYearOccurrences(year, sunniOffset, shiaOffset), { school, categories, query: "" }, () => "")
        const items = events.map(({ key, eventId, dateKey, hijri }) => ({
            uid: key,
            dateKey,
            title: t(`event_${eventId}`),
            description: hijri && formatHijri(hijri),
        }))
        downloadIcs(`calendar-${year}.ics`, buildIcs(items, t("page_title"), new Date()))
    }
}
