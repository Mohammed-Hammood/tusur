import type {
    CalendarSchoolT,
    EventFiltersT,
    EventOccurrenceT,
    EventStyleT,
    HijriDateT,
    HijriEventT,
} from "../types"
import { addDays, dayKey, daysBetween, utcDate, yearOfKey } from "./days"
import { CALENDAR_EVENTS } from "./events-data"
import { hijriOnDate } from "./hijri"

type ScannedDay = {
    key: string
    hijri: HijriDateT
    last: boolean
}

/** Hijri date of every day of a Gregorian year under one offset. */
function scanYear(year: number, offset: number): ScannedDay[] {
    const start = utcDate(year, 0, 1)
    const days = daysBetween(start, utcDate(year + 1, 0, 1))
    const result: ScannedDay[] = []
    let next = hijriOnDate(start, offset)
    for (let i = 0; i < days; i += 1) {
        const current = next
        const date = addDays(start, i)
        next = hijriOnDate(addDays(date, 1), offset)
        result.push({ key: dayKey(date), hijri: current, last: next.day === 1 })
    }
    return result
}

function hijriOccurrences(def: HijriEventT, scans: Record<CalendarSchoolT, ScannedDay[]>): EventOccurrenceT[] {
    const byDate = new Map<string, EventOccurrenceT>()
    for (const school of def.schools) {
        for (const day of scans[school]) {
            const matches = day.hijri.month === def.month && (def.day === "last" ? day.last : day.hijri.day === def.day)
            if (!matches || (def.ahYear && day.hijri.year < def.ahYear)) continue
            const existing = byDate.get(day.key)
            if (existing) {
                existing.school = "both"
                continue
            }
            byDate.set(day.key, {
                key: `${def.id}:${day.key}`,
                eventId: def.id,
                dateKey: day.key,
                category: def.category,
                school,
                hijri: day.hijri,
                ahYear: def.ahYear,
            })
        }
    }
    return [...byDate.values()]
}

const cache = new Map<string, EventOccurrenceT[]>()

/** Every event that falls inside a Gregorian year (not before it happened), with each tradition's own month start. */
export function getYearOccurrences(year: number, sunniOffset: number, shiaOffset: number): EventOccurrenceT[] {
    const cacheKey = `${year}|${sunniOffset}|${shiaOffset}`
    const cached = cache.get(cacheKey)
    if (cached) return cached

    const sunniScan = scanYear(year, sunniOffset)
    const scans: Record<CalendarSchoolT, ScannedDay[]> = {
        sunni: sunniScan,
        shia: sunniOffset === shiaOffset ? sunniScan : scanYear(year, shiaOffset),
    }

    const result: EventOccurrenceT[] = []
    for (const def of CALENDAR_EVENTS) {
        if (def.kind === "hijri") {
            result.push(...hijriOccurrences(def, scans))
        } else if (!def.year || def.year <= year) {
            const dateKey = dayKey(utcDate(year, def.month - 1, def.day))
            result.push({
                key: `${def.id}:${dateKey}`,
                eventId: def.id,
                dateKey,
                category: def.category,
                school: "both",
                year: def.year,
                approximate: def.approximate,
            })
        }
    }

    result.sort((a, b) => (a.dateKey === b.dateKey ? a.eventId.localeCompare(b.eventId) : a.dateKey < b.dateKey ? -1 : 1))
    cache.set(cacheKey, result)
    return result
}

export function filterOccurrences(
    list: readonly EventOccurrenceT[],
    filters: EventFiltersT,
    titleOf: (eventId: string) => string,
): EventOccurrenceT[] {
    const query = filters.query.trim().toLowerCase()
    return list.filter((occurrence) => {
        if (!filters.categories.includes(occurrence.category)) return false
        if (filters.school !== "all" && occurrence.school !== "both" && occurrence.school !== filters.school) return false
        return !query || titleOf(occurrence.eventId).toLowerCase().includes(query)
    })
}

/** Which color an event takes. */
export function eventStyle(occurrence: Pick<EventOccurrenceT, "category" | "school">): EventStyleT {
    if (occurrence.category === "history") return "history"
    if (occurrence.category === "general") return "general"
    return occurrence.school === "both" ? "common" : occurrence.school
}

/** First event on or after `fromKey`, looking at this year and the next. */
export function findNextOccurrence(
    fromKey: string,
    sunniOffset: number,
    shiaOffset: number,
    filters: Pick<EventFiltersT, "school" | "categories">,
): EventOccurrenceT | null {
    const year = yearOfKey(fromKey)
    for (const y of [year, year + 1]) {
        const list = filterOccurrences(getYearOccurrences(y, sunniOffset, shiaOffset), { ...filters, query: "" }, () => "")
        const found = list.find((occurrence) => occurrence.dateKey >= fromKey)
        if (found) return found
    }
    return null
}

/** Years between the event and this date, or null when the year of the event is not known. */
export function yearsSince(occurrence: EventOccurrenceT): number | null {
    if (occurrence.year) return yearOfKey(occurrence.dateKey) - occurrence.year
    if (occurrence.ahYear && occurrence.hijri) return occurrence.hijri.year - occurrence.ahYear
    return null
}
