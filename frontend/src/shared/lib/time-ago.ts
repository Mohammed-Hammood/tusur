/** Relative time ("5 minutes ago") in a language, used by the "recently used / read" lists. */

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 365 * 24 * 3600],
    ["month", 30 * 24 * 3600],
    ["week", 7 * 24 * 3600],
    ["day", 24 * 3600],
    ["hour", 3600],
    ["minute", 60],
]

/**
 * "5 minutes ago" / "قبل ٥ دقائق" in the language of the interface.
 * `time`: an ISO date string, a timestamp (ms) or a Date. An invalid date gives an empty string.
 */
export function timeAgo(time: string | number | Date, locale: string, now = Date.now()): string {
    const ms = time instanceof Date ? time.getTime() : typeof time === "string" ? Date.parse(time) : time
    if (Number.isNaN(ms)) return ""
    const seconds = Math.round((ms - now) / 1000)
    const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
    for (const [unit, size] of UNITS) {
        if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit)
    }
    return format.format(0, "minute")
}
