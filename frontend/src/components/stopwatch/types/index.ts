/** A timer of the stopwatch page (the same shape on the device and from the API). */
export type TimerT = {
    /** The creation time (ms): unique on a device. */
    id: number
    name: string
    /** When it would have started to show its time (see lib/timers.ts); "" while stopped. */
    start: string
    msec: number
    color: string
    enabled: boolean
    addToTotal: boolean
    active: boolean
    /** ISO date of the last change (started, stopped, edited, reset...). */
    updatedAt: string
    /** "countdown" counts down from `durationMs`. */
    kind: "stopwatch" | "countdown"
    /** 0 for a stopwatch. */
    durationMs: number
    /** The runs of the timer (start → stop), newest first: its history on this device. */
    sessions?: { start: string; end: string; ms: number }[]
}

/** `-id`: newest first, `id`: oldest first (the id is the creation time), `-updated`: last updated first. */
export type TimersOrderT = "-id" | "id" | "-updated"

export type TimersFiltersT = {
    /** Part of the name, any case. */
    query: string
    order: TimersOrderT
    limit: number
    page: number
}

/** What is saved on this device (under `wot:stopwatch`). */
export type StopwatchStorageT = {
    /** The timers of a visitor not signed in (signed in, the API keeps them). */
    timers: TimerT[]
    /** The order, timers per page and search (not the page). */
    filters: Omit<TimersFiltersT, "page">
    /** Accounts the timers of this device were copied to (once per account). */
    copiedTo: number[]
}
