import type { TypingActivityDayT } from "../types"
import { localDateKey } from "@/shared/lib/datetime"


/** Seconds typed on a day. */
export const secondsOn = (activity: TypingActivityDayT[], date: Date): number =>
    activity.find((day) => day.date === localDateKey(date))?.seconds ?? 0

/**
 * Days in a row on which the goal was reached, up to today.
 * Today does not break the streak while the goal is not reached yet (the day is not over).
 */
export function goalStreak(activity: TypingActivityDayT[], goalSeconds: number, today: Date): number {
    if (goalSeconds <= 0) return 0
    const reached = (date: Date) => secondsOn(activity, date) >= goalSeconds
    const day = new Date(today)
    if (!reached(day)) day.setDate(day.getDate() - 1)
    let streak = 0
    while (reached(day)) {
        streak++
        day.setDate(day.getDate() - 1)
    }
    return streak
}

/** The last `count` days, oldest first, with the seconds typed on each. */
export function lastDays(activity: TypingActivityDayT[], count: number, today: Date): { date: Date; seconds: number }[] {
    return Array.from({ length: count }, (_, i) => {
        const date = new Date(today)
        date.setDate(date.getDate() - (count - 1 - i))
        return { date, seconds: secondsOn(activity, date) }
    })
}
