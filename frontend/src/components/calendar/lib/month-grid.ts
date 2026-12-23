import type { GridDayT, WeekStartT } from "../types"
import { addDays, dayKey, utcDate } from "./days"

/** The days of a month in whole weeks, filled with days of the months next to it. */
export function buildMonthGrid(year: number, month0: number, weekStart: WeekStartT): GridDayT[] {
    const first = utcDate(year, month0, 1)
    const daysInMonth = utcDate(year, month0 + 1, 0).getUTCDate()
    const lead = (first.getUTCDay() - weekStart + 7) % 7
    const start = addDays(first, -lead)

    return Array.from({ length: Math.ceil((lead + daysInMonth) / 7) * 7 }, (_, index) => {
        const date = addDays(start, index)
        return { date, key: dayKey(date), inMonth: date.getUTCMonth() === month0 }
    })
}
