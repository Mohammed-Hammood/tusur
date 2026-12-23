import type { CalendarSchoolT, EventCategoryT, EventStyleT, SchoolFilterT, WeekStartT } from "../types"

export const CALENDAR_OFFSET_LIMIT = 2
export const CALENDAR_MIN_YEAR = 1900
export const CALENDAR_MAX_YEAR = 2100
export const HIJRI_MIN_YEAR = 1317
export const HIJRI_MAX_YEAR = 1524

export const EVENT_CATEGORIES: readonly EventCategoryT[] = ["islamic", "history", "general"]
export const CALENDAR_SCHOOLS: readonly CalendarSchoolT[] = ["shia", "sunni"]
export const SCHOOL_FILTERS: readonly SchoolFilterT[] = ["all", ...CALENDAR_SCHOOLS]
export const WEEK_START_OPTIONS: readonly WeekStartT[] = [6, 0, 1]

/** The color of every kind of event (the `event-*` tokens of styles/globals.css). */
export const EVENT_DOT_CLASS: Record<EventStyleT, string> = {
    shia: "bg-event-shia",
    sunni: "bg-event-sunni",
    common: "bg-event-common",
    history: "bg-event-history",
    general: "bg-event-general",
}

/** The color key of the title card. `labelKey` is in calendar.json. */
export const EVENT_LEGEND: readonly { style: EventStyleT; labelKey: string }[] = [
    { style: "shia", labelKey: "school_shia" },
    { style: "sunni", labelKey: "school_sunni" },
    { style: "common", labelKey: "school_both" },
    { style: "history", labelKey: "category_history" },
    { style: "general", labelKey: "category_general" },
]
