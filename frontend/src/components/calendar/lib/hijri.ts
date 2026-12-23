import type { HijriDateT } from "../types"
import { DAY_MS } from "./days"

/** 1 Muharram 1 AH, civil: 19 July 622. */
const HIJRI_EPOCH_MS = Date.UTC(622, 6, 19)
const MEAN_YEAR_DAYS = 354.36667
const MEAN_MONTH_DAYS = 29.530588

/** Umm al-Qura, the official calendar of Saudi Arabia. Tables cover 1300 to 1600 AH. */
const formatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    timeZone: "UTC",
})

const cache = new Map<number, HijriDateT>()

function baseHijriAt(ms: number): HijriDateT {
    const cached = cache.get(ms)
    if (cached) return cached
    let year = 0
    let month = 0
    let day = 0
    for (const part of formatter.formatToParts(ms)) {
        if (part.type === "day") day = Number(part.value)
        else if (part.type === "month") month = Number(part.value)
        else if (part.type === "year") year = Number(part.value)
    }
    const result = { year, month, day }
    cache.set(ms, result)
    return result
}

/**
 * Hijri date of a calendar day (a Date at 00:00 UTC).
 * offset: days the local month start lags behind Umm al-Qura (moon sighting).
 */
export function hijriOnDate(date: Date, offset: number): HijriDateT {
    return baseHijriAt(date.getTime() - offset * DAY_MS)
}

const hijriKey = (h: HijriDateT) => h.year * 10_000 + h.month * 100 + h.day

/** The calendar day of a Hijri date, or null if that date does not exist (e.g. day 30 of a 29-day month). */
export function hijriToDate(target: HijriDateT, offset: number): Date | null {
    const days = (target.year - 1) * MEAN_YEAR_DAYS + (target.month - 1) * MEAN_MONTH_DAYS + (target.day - 1)
    let ms = Math.round((HIJRI_EPOCH_MS + days * DAY_MS) / DAY_MS) * DAY_MS + offset * DAY_MS
    const wanted = hijriKey(target)

    for (let step = 0; step < 80; step += 1) {
        const current = hijriKey(hijriOnDate(new Date(ms), offset))
        if (current === wanted) return new Date(ms)
        ms += current < wanted ? DAY_MS : -DAY_MS
    }
    return null
}
