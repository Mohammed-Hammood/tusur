/*
 * A calendar day is a Date at 00:00 UTC, and its key is "YYYY-MM-DD". Nothing here depends on the visitor's
 * time zone, so a day never moves by one. ("Today" comes from `localDateKey` of `@/shared/lib/datetime`.)
 */

export const DAY_MS = 86_400_000

export const utcDate = (year: number, month0: number, day: number): Date => new Date(Date.UTC(year, month0, day))

export const addDays = (date: Date, days: number): Date => new Date(date.getTime() + days * DAY_MS)

export const daysBetween = (from: Date, to: Date): number => Math.round((to.getTime() - from.getTime()) / DAY_MS)

/** "2026-12-14" */
export const dayKey = (date: Date): string => date.toISOString().slice(0, 10)

export const dayFromKey = (key: string): Date => {
    const [year, month, day] = key.split("-").map(Number)
    return utcDate(year, month - 1, day)
}

export const yearOfKey = (key: string): number => Number(key.slice(0, 4))
