import { CALENDAR_OFFSET_LIMIT, EVENT_CATEGORIES, SCHOOL_FILTERS, WEEK_START_OPTIONS } from "../constants"
import type { CalendarStorageT, EventCategoryT, SchoolFilterT, WeekStartT } from "../types"

/**
 * The first visit. Shia authorities often announce a month one day after the Umm al-Qura calendar,
 * so their offset starts at 1. Both offsets can be changed in the settings.
 */
export const calendarDefaults = (): CalendarStorageT => ({
    sunniOffset: 0,
    shiaOffset: 1,
    weekStart: 0,
    school: "all",
    categories: [...EVENT_CATEGORIES],
})

export const clampOffset = (value: number) => Math.min(CALENDAR_OFFSET_LIMIT, Math.max(-CALENDAR_OFFSET_LIMIT, value))

const repairOffset = (value: unknown, fallback: number) =>
    typeof value === "number" && Number.isInteger(value) ? clampOffset(value) : fallback

/** Anything read from the storage (nothing, an older version, a hand-edited value...) -> valid saved data. */
export function repairCalendarData(saved: unknown): CalendarStorageT {
    const defaults = calendarDefaults()
    const data = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof CalendarStorageT, unknown>>
    const savedCategories: unknown[] = Array.isArray(data.categories) ? data.categories : []
    const categories: EventCategoryT[] = EVENT_CATEGORIES.filter((category) => savedCategories.includes(category))
    return {
        sunniOffset: repairOffset(data.sunniOffset, defaults.sunniOffset),
        shiaOffset: repairOffset(data.shiaOffset, defaults.shiaOffset),
        weekStart: WEEK_START_OPTIONS.includes(data.weekStart as WeekStartT) ? (data.weekStart as WeekStartT) : defaults.weekStart,
        school: SCHOOL_FILTERS.includes(data.school as SchoolFilterT) ? (data.school as SchoolFilterT) : defaults.school,
        categories: categories.length ? categories : defaults.categories,
    }
}
