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

/** The date and the time in the language of the interface: "Dec 5, 2026, 2:05 PM". An invalid date gives "". */
export const formatDateTime = (date: string | number | Date, locale: string): string => {
    const time = date instanceof Date ? date.getTime() : typeof date === "string" ? Date.parse(date) : date;
    return Number.isNaN(time) ? "" : new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(time);
};
