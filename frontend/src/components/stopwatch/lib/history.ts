/** A run of a timer, the same shape for the device and the account. */
export type HistoryRunT = { id: string; start: number; end: number; ms: number; ongoing?: boolean }

export type HistoryDayT = { key: string; date: Date; ms: number }

export type HistoryStatsT = {
    today: number
    week: number
    month: number
    /** The last 7 days, oldest first (the bars). */
    days: HistoryDayT[]
}

const DAY_MS = 86_400_000

const startOfDay = (at: number): number => {
    const date = new Date(at)
    date.setHours(0, 0, 0, 0)
    return date.getTime()
}

/**
 * Time per day in the visitor's time zone. A run over midnight is split between the two days.
 * `runs` cover the last 30 days at least.
 */
export function historyStats(runs: HistoryRunT[], now: number): HistoryStatsT {
    const today = startOfDay(now)
    const perDay = new Map<number, number>()
    for (const run of runs) {
        let from = run.start
        while (from < run.end) {
            const day = startOfDay(from)
            // the next midnight (a day lasts 23 to 25 hours with daylight saving, so +26 h lands in the next day)
            const until = Math.min(run.end, startOfDay(day + DAY_MS + 2 * 3_600_000))
            perDay.set(day, (perDay.get(day) ?? 0) + (until - from))
            from = until
        }
    }
    const sumSince = (since: number) => [...perDay].reduce((sum, [day, ms]) => (day >= since ? sum + ms : sum), 0)
    // the day before `today` at the same hour can be 23 or 25 hours earlier (daylight saving): startOfDay fixes it
    const dayKey = (offset: number) => startOfDay(today - offset * DAY_MS + 3_600_000 * 2)
    return {
        today: sumSince(today),
        week: sumSince(dayKey(6)),
        month: sumSince(dayKey(29)),
        days: Array.from({ length: 7 }, (_, i) => {
            const day = dayKey(6 - i)
            return { key: String(day), date: new Date(day), ms: perDay.get(day) ?? 0 }
        }),
    }
}

