import type { DailyActivityT } from "@/shared/types"
import { localDateKey } from "@/shared/lib/datetime"


const isActive = (day: DailyActivityT | undefined): boolean =>
    !!day && (day.lessons.length > 0 || day.seconds > 0 || day.words > 0 || day.reviews > 0)

/**
 * Days in a row with some learning, up to today. A streak is not broken before the end of today:
 * when nothing was done yet today, it counts up to yesterday.
 */
export const currentStreak = (activity: DailyActivityT[], today = new Date()): number => {
    const byDate = new Map(activity.map((day) => [day.date, day]))
    const day = new Date(today)
    if (!isActive(byDate.get(localDateKey(day)))) day.setDate(day.getDate() - 1)
    let streak = 0
    while (isActive(byDate.get(localDateKey(day)))) {
        streak += 1
        day.setDate(day.getDate() - 1)
    }
    return streak
}

/** The last `count` days, oldest first, with empty days filled in (for the week chart). */
export const lastDays = (activity: DailyActivityT[], count: number, today = new Date()): DailyActivityT[] => {
    const byDate = new Map(activity.map((day) => [day.date, day]))
    return Array.from({ length: count }, (_, i) => {
        const day = new Date(today)
        day.setDate(day.getDate() - (count - 1 - i))
        const date = localDateKey(day)
        return byDate.get(date) ?? { date, lessons: [], seconds: 0, words: 0, reviews: 0 }
    })
}
