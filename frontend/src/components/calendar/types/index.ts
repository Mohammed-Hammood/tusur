export type CalendarSchoolT = "shia" | "sunni"
/** "both": the two traditions mark the event on the same day. */
export type EventSchoolT = CalendarSchoolT | "both"
export type SchoolFilterT = "all" | CalendarSchoolT
export type EventCategoryT = "islamic" | "history" | "general"
/** 0 = Sunday, 1 = Monday, 6 = Saturday */
export type WeekStartT = 0 | 1 | 6
/** Which color an event takes. */
export type EventStyleT = "shia" | "sunni" | "common" | "history" | "general"

export type HijriDateT = {
    year: number
    month: number
    day: number
}

export type HijriEventT = {
    kind: "hijri"
    id: string
    category: EventCategoryT
    month: number
    /** "last": the last day of the month (29 or 30). */
    day: number | "last"
    /** Traditions that mark it. With two, each one counts the month with its own offset. */
    schools: CalendarSchoolT[]
    /** Year of the event itself, in AH, when it is well known. */
    ahYear?: number
}

export type GregorianEventT = {
    kind: "gregorian"
    id: string
    category: EventCategoryT
    month: number
    day: number
    /** Year of the event itself. */
    year?: number
    /** The date can move by a day between years. */
    approximate?: boolean
}

export type CalendarEventT = HijriEventT | GregorianEventT

/** An event on one day of one year. */
export type EventOccurrenceT = {
    key: string
    eventId: string
    /** "YYYY-MM-DD" in the Gregorian calendar. */
    dateKey: string
    category: EventCategoryT
    school: EventSchoolT
    hijri?: HijriDateT
    ahYear?: number
    year?: number
    approximate?: boolean
}

/** Saved on the device: the settings and the filters. */
export type CalendarStorageT = {
    /** Days added to the Umm al-Qura date: the difference in sighting the moon. */
    sunniOffset: number
    shiaOffset: number
    weekStart: WeekStartT
    school: SchoolFilterT
    categories: EventCategoryT[]
}

export type EventFiltersT = {
    school: SchoolFilterT
    categories: readonly EventCategoryT[]
    query: string
}

export type GridDayT = {
    date: Date
    key: string
    inMonth: boolean
}
