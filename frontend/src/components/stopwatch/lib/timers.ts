import type { TimerT } from "../types"

/**
 * The rules of the timers, as pure functions of the list (the same rules as backend/stopwatch/services.py):
 * - at most one timer runs; starting or selecting another stops it (its run goes to the history);
 * - exactly one timer is active when there is any (the one of the big clock); the list can be empty;
 * - a countdown stops at its duration; starting a finished countdown starts it again.
 *
 * Time model: a stopped timer shows `msec`;
 * a running one shows `now - start`, where `start` is "when it would have started to show that time".
 */
export type { TimerT }
export type TimerKindT = "stopwatch" | "countdown"
export type TimerSessionT = NonNullable<TimerT["sessions"]>[0]
/** What the add / edit form changes. `msec` is the time shown (a stopwatch) or 0 (a countdown starts full). */
export type TimerValuesT = Pick<TimerT, "name" | "msec" | "color"> & { kind: TimerKindT; durationMs: number }

/** A timer keeps at most this many runs on the device (the account keeps them all). */
export const MAX_LOCAL_SESSIONS = 500
export const MAX_TIMERS = 100

export const kindOf = (timer: TimerT): TimerKindT => timer.kind
export const isCountdown = (timer: TimerT): boolean => kindOf(timer) === "countdown"

/** Milliseconds a timer shows at `now` (counted up; a countdown never goes past its duration). */
export function elapsedOf(timer: TimerT, now: number): number {
    const elapsed = timer.enabled ? Math.max(0, now - new Date(timer.start).getTime()) : timer.msec
    return isCountdown(timer) ? Math.min(elapsed, timer.durationMs) : elapsed
}

/** What the clock shows: the time counted (stopwatch) or the time left (countdown). */
export const shownOf = (timer: TimerT, now: number): number =>
    isCountdown(timer) ? Math.max(0, timer.durationMs - elapsedOf(timer, now)) : elapsedOf(timer, now)

export const isFinished = (timer: TimerT, now: number): boolean =>
    isCountdown(timer) && timer.durationMs > 0 && elapsedOf(timer, now) >= timer.durationMs

/** When a running countdown ends (ms), or null. */
export const endsAt = (timer: TimerT): number | null =>
    timer.enabled && isCountdown(timer) ? new Date(timer.start).getTime() + timer.durationMs : null

const iso = (at: number) => new Date(at).toISOString()

export function createTimer(patch: Partial<TimerT> = {}, at = Date.now()): TimerT {
    return {
        id: at,
        name: "",
        msec: 0,
        color: "black",
        enabled: false,
        addToTotal: true,
        active: true,
        start: "",
        kind: "stopwatch",
        durationMs: 0,
        sessions: [],
        updatedAt: iso(at),
        ...patch,
    }
}

/** The values of a new empty timer (the default first timer). */
export const createTimerValues = (): TimerValuesT => ({ name: "", color: "black", msec: 0, kind: "stopwatch", durationMs: 0 })

/** Exactly one timer is active (the list can also be empty). */
export function normalize(timers: TimerT[]): TimerT[] {
    if (timers.length === 0) return timers
    const activeId = (timers.find((item) => item.active) ?? timers[0]).id
    return timers.map((item) => (item.active === (item.id === activeId) ? item : { ...item, active: item.id === activeId }))
}

/** Stops the timer at `at` and saves the run in its history (device mode). */
export function stopped(timer: TimerT, at: number, keepHistory = true): TimerT {
    if (!timer.enabled) return timer
    const total = elapsedOf(timer, at)
    const run = total - timer.msec
    const runStart = new Date(timer.start).getTime() + timer.msec
    const sessions = keepHistory && run > 0
        ? [{ start: iso(runStart), end: iso(runStart + run), ms: run }, ...(timer.sessions ?? [])].slice(0, MAX_LOCAL_SESSIONS)
        : timer.sessions
    return { ...timer, enabled: false, msec: total, sessions, updatedAt: iso(at) }
}

const stopAll = (timers: TimerT[], at: number, keepId?: number) =>
    timers.map((item) => (item.id === keepId ? item : stopped(item, at)))

/** Start / stop the active timer. */
export function toggleActive(timers: TimerT[], at: number): TimerT[] {
    return timers.map((item) => {
        if (!item.active) return item
        if (item.enabled) return stopped(item, at)
        // a finished countdown starts again from zero
        const msec = isFinished(item, at) ? 0 : item.msec
        return { ...item, msec, enabled: true, start: iso(at - msec), updatedAt: iso(at) }
    })
}

export function resetActive(timers: TimerT[], at: number): TimerT[] {
    return timers.map((item) => (item.active ? { ...stopped(item, at), msec: 0, updatedAt: iso(at) } : item))
}

/** Makes `id` the active timer; the timer that ran stops (clicking the active one changes nothing). */
export function select(timers: TimerT[], id: number, at: number): TimerT[] {
    if (timers.find((item) => item.id === id)?.active) return timers
    return stopAll(timers, at).map((item) => ({ ...item, active: item.id === id }))
}

const fromValues = (values: TimerValuesT): Partial<TimerT> => ({
    name: values.name,
    color: values.color,
    kind: values.kind,
    durationMs: values.kind === "countdown" ? values.durationMs : 0,
    msec: values.kind === "countdown" ? Math.min(values.msec, values.durationMs) : values.msec,
})

export function add(timers: TimerT[], values: TimerValuesT, at: number): TimerT[] {
    return [...stopAll(timers, at).map((item) => ({ ...item, active: false })), createTimer(fromValues(values), at)]
}

/** Saving the form stops the timer (the form starts from the time it reached). */
export function edit(timers: TimerT[], id: number, values: TimerValuesT, at: number): TimerT[] {
    return timers.map((item) => (item.id === id ? { ...stopped(item, at), ...fromValues(values), enabled: false, updatedAt: iso(at) } : item))
}

/** The last timer can be deleted too (the list is then empty). */
export function remove(timers: TimerT[], id: number): TimerT[] {
    // normalize() activates the first timer when the active one was removed
    return normalize(timers.filter((item) => item.id !== id))
}

export function toggleTotal(timers: TimerT[], id: number, at: number): TimerT[] {
    return timers.map((item) => (item.id === id ? { ...item, addToTotal: !item.addToTotal, updatedAt: iso(at) } : item))
}

/** Imported timers are added stopped; the active timer stays the same. */
export function importInto(timers: TimerT[], imported: TimerT[], at: number): TimerT[] {
    const added = imported.map((item, i) => ({ ...item, id: at + i, active: false, enabled: false, start: "", updatedAt: iso(at) }))
    return normalize([...timers, ...added])
}

export function clearHistory(timers: TimerT[], id: number): TimerT[] {
    return timers.map((item) => (item.id === id ? { ...item, sessions: [] } : item))
}
