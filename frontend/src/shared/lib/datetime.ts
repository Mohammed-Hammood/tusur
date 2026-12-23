const pad = (value: number): string => (value < 10 ? `0${value}` : `${value}`);

const DAY_MS = 86400000;
const WEEK_MS = 7 * DAY_MS;
const MONTH_MS = 2629746000;
const YEAR_MS = 31556926000;

/** "2026-11-23" from the UTC date of a timestamp */
const formatUTC = (timestamp: number): string => {
    const date = new Date(timestamp);
    return `${pad(date.getUTCFullYear())}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};

/** The local date ("fullDate"), the UTC date, and the UTC dates one day, week, month and year before it. */
export const getDate = (dateTimeString: string) => {
    const date = new Date(dateTimeString);
    const time = date.getTime();
    return {
        fullDate: `${pad(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
        fullDateUTC: formatUTC(time),
        lastDayUTC: formatUTC(time - DAY_MS),
        lastWeekUTC: formatUTC(time - WEEK_MS),
        lastMonthUTC: formatUTC(time - MONTH_MS),
        lastYearUTC: formatUTC(time - YEAR_MS),
    };
};

/** Splits a duration in milliseconds. Everything except `milliseconds` is zero-padded. */
export const getTime = (timestamp: number): { milliseconds: string, seconds: string, minutes: string, hours: string, allHours: string } => {
    return {
        milliseconds: timestamp.toString(),
        seconds: pad(Math.floor((timestamp / 1000) % 60)),
        minutes: pad(Math.floor((timestamp / 60000) % 60)),
        hours: pad(Math.floor((timestamp / 3600000) % 24)),
        allHours: pad(Math.floor(timestamp / 3600000)),
    };
};

/** "14:05, 23-11-2026" */
export const getFormatedDateTime = (dateTimeString: string): string => {
    const dateTime = new Date(dateTimeString);
    const time = `${pad(dateTime.getHours())}:${pad(dateTime.getMinutes())}`;
    const date = `${pad(dateTime.getDate())}-${pad(dateTime.getMonth() + 1)}-${dateTime.getFullYear()}`;
    return `${time}, ${date}`;
};

/*
 * Shared date / time formatting. Mini-apps never format dates or durations themselves (no `Intl.DateTimeFormat`,
 * `toLocaleString` or hand-made "mm:ss" in components): they use these, so the same kind of value looks the same in
 * every app. `locale` is the language of the interface (`i18n.language`). An invalid date gives "".
 */

export type DateInput = string | number | Date;

const toTime = (date: DateInput): number =>
    date instanceof Date ? date.getTime() : typeof date === "string" ? Date.parse(date) : date;

// Intl formatters are slow to create: one per locale and options (lists format many dates).
const formatters = new Map<string, Intl.DateTimeFormat>();
const dateTimeFormat = (locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => {
    const key = `${locale}|${JSON.stringify(options)}`;
    let formatter = formatters.get(key);
    if (!formatter) {
        formatter = new Intl.DateTimeFormat(locale, options);
        formatters.set(key, formatter);
    }
    return formatter;
};

const format = (date: DateInput, locale: string, options: Intl.DateTimeFormatOptions): string => {
    const time = toTime(date);
    return Number.isNaN(time) ? "" : dateTimeFormat(locale, options).format(time);
};

export type DateStyleT = "short" | "medium" | "long" | "full";

/** The date and the time: "short" "12/5/26, 2:05 PM" (lists, histories), "medium" "Dec 5, 2026, 2:05 PM" (one date shown alone). */
export const formatDateTime = (date: DateInput, locale: string, style: "short" | "medium" = "medium"): string =>
    format(date, locale, { dateStyle: style, timeStyle: "short" });

/** The date only ("Dec 5, 2026"). `timeZone`: the day in another time zone (prayer times of a city). */
export const formatDate = (date: DateInput, locale: string, style: DateStyleT = "medium", options: { timeZone?: string } = {}): string =>
    format(date, locale, { dateStyle: style, ...(options.timeZone ? { timeZone: options.timeZone } : {}) });

/** The time of day ("2:05 PM" / "14:05" as the language writes it). */
export const formatTimeOfDay = (date: DateInput, locale: string): string =>
    format(date, locale, { timeStyle: "short" });

/** The name of the week day: "narrow" "M" (small charts), "short" "Mon". */
export const weekdayName = (date: DateInput, locale: string, width: "narrow" | "short" | "long" = "short"): string =>
    format(date, locale, { weekday: width });

/** Day and month in numbers ("5/12"), without the direction marks some languages add (chart labels). */
export const formatDayMonth = (date: DateInput, locale: string): string =>
    format(date, locale, { day: "numeric", month: "numeric" }).replace(/[‎‏؜]/g, "");

export type CalendarDayStyleT = "full" | "day_month" | "month_year";

const CALENDAR_DAY_STYLES: Record<CalendarDayStyleT, Intl.DateTimeFormatOptions> = {
    full: { weekday: "long", day: "numeric", month: "long", year: "numeric" },
    day_month: { day: "numeric", month: "long" },
    month_year: { month: "long", year: "numeric" },
};

/**
 * A day of the Gregorian calendar kept as a Date at 00:00 UTC: "full" "Monday, December 14, 2026", "day_month"
 * "December 14", "month_year" "December 2026". Gregorian with Latin digits in every language (Persian would use its
 * own calendar), so it can stand next to a Hijri date.
 */
export const formatCalendarDay = (date: Date, locale: string, style: CalendarDayStyleT = "full"): string =>
    format(date, `${locale}-u-ca-gregory-nu-latn`, { ...CALENDAR_DAY_STYLES[style], timeZone: "UTC" });

/** The local calendar day "YYYY-MM-DD" (a day starts at midnight where the visitor is). Saved as a key: never change it. */
export const localDateKey = (date: Date): string =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export type ClockOptionsT = {
    /** "always" "01:02:03" (hours padded, not capped at 24), "auto" only when there are hours, "never" "62:03". */
    hours?: "always" | "auto" | "never";
    /** "05:09" instead of "5:09" when the minutes come first. */
    padMinutes?: boolean;
};

/**
 * A duration in milliseconds as a clock: "01:02:03", "1:02:03", "5:09"... (Latin digits, read left to right).
 * Seconds are rounded down; a negative or invalid duration is 0.
 */
export const formatClock = (ms: number, { hours = "always", padMinutes = false }: ClockOptionsT = {}): string => {
    const total = Number.isFinite(ms) && ms > 0 ? Math.floor(ms / 1000) : 0;
    const h = Math.floor(total / 3600);
    const s = pad(total % 60);
    if (hours === "never") return `${Math.floor(total / 60)}:${s}`;
    const m = Math.floor((total % 3600) / 60);
    if (hours === "always") return `${pad(h)}:${pad(m)}:${s}`;
    return h > 0 ? `${h}:${pad(m)}:${s}` : `${padMinutes ? pad(m) : m}:${s}`;
};

/** A duration in words with short units: "1 h 05 min", "12 min 30 s", "45 s" (rounded to the second). */
export const formatDurationUnits = (ms: number): string => {
    const total = Math.round(ms / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) return `${h} h ${pad(m)} min`;
    if (m > 0) return `${m} min ${pad(s)} s`;
    return `${s} s`;
};

const LONG_UNITS = [["year", 31557600], ["day", 86400], ["hour", 3600], ["minute", 60], ["second", 1]] as const;

/**
 * A very long duration in its largest whole unit, in words of the interface language: "3 hours", "1.2K years"
 * (e.g. the time to crack a password). Under one second gives "": the caller shows its own "instantly".
 */
export const formatDurationLong = (ms: number, locale: string): string => {
    const seconds = ms / 1000;
    // NaN or under a second: "". Infinity (a very long password) is capped below.
    if (!(seconds >= 1)) return "";
    const [unit, size] = LONG_UNITS.find(([, s]) => seconds >= s) ?? LONG_UNITS[LONG_UNITS.length - 1];
    return new Intl.NumberFormat(locale, {
        style: "unit", unit, unitDisplay: "long", notation: "compact", maximumFractionDigits: 1,
    }).format(Math.min(seconds / size, 1e15));
};

/** Seconds with one decimal and Latin digits in every language ("23.4"), e.g. a game time. */
export const formatSecondsDecimal = (ms: number, locale: string): string => {
    try {
        return new Intl.NumberFormat(`${locale}-u-nu-latn`, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(ms / 1000);
    } catch {
        return (ms / 1000).toFixed(1);
    }
};

/* Relative time ("5 minutes ago") in the language of the interface. */
const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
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
    for (const [unit, size] of RELATIVE_UNITS) {
        if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit)
    }
    return format.format(0, "minute")
}
