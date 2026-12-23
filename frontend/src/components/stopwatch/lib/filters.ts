import type { TimerT, TimersFiltersT, TimersOrderT } from "../types"

export type { TimersFiltersT, TimersOrderT }

export const DEFAULT_TIMERS_FILTERS: TimersFiltersT = { query: "", order: "-id", limit: 5, page: 1 }
export const TIMERS_LIMITS = [5, 10, 20, 50]
export const TIMERS_ORDERS: { value: TimersOrderT; label: string }[] = [
    { value: "-id", label: "newest_first" },
    { value: "id", label: "oldest_first" },
    { value: "-updated", label: "last_updated" },
]

const updatedTime = (timer: TimerT): number => Date.parse(timer.updatedAt)

const COMPARE: Record<TimersOrderT, (a: TimerT, b: TimerT) => number> = {
    "-id": (a, b) => b.id - a.id,
    "id": (a, b) => a.id - b.id,
    "-updated": (a, b) => updatedTime(b) - updatedTime(a) || b.id - a.id,
}

/** The timers that match the search, in the chosen order (all pages). */
export function filterTimers(timers: TimerT[], { query, order }: Pick<TimersFiltersT, "query" | "order">): TimerT[] {
    const needle = query.trim().toLocaleLowerCase()
    const matching = needle ? timers.filter((timer) => timer.name.toLocaleLowerCase().includes(needle)) : timers
    return [...matching].sort(COMPARE[order])
}
