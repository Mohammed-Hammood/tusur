import type { StopwatchStorageT, TimerT } from "../types"
import { DEFAULT_TIMERS_FILTERS, TIMERS_LIMITS, TIMERS_ORDERS } from "./filters"
import { MAX_LOCAL_SESSIONS, MAX_TIMERS, normalize } from "./timers"

export const STOPWATCH_DEFAULTS: StopwatchStorageT = {
    timers: [],
    filters: { query: "", order: DEFAULT_TIMERS_FILTERS.order, limit: DEFAULT_TIMERS_FILTERS.limit },
    copiedTo: [],
}

const isDate = (value: unknown): value is string => typeof value === "string" && !Number.isNaN(Date.parse(value))
const isCount = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0

function isSession(value: unknown): value is NonNullable<TimerT["sessions"]>[0] {
    const s = value as { start?: unknown; end?: unknown; ms?: unknown } | null
    return !!s && isDate(s.start) && isDate(s.end) && isCount(s.ms)
}

/** A saved timer, or null when it cannot be read. */
function repairTimer(value: unknown): TimerT | null {
    const t = value as Partial<Record<keyof TimerT, unknown>> | null
    if (!t || !Number.isInteger(t.id) || typeof t.name !== "string" || typeof t.start !== "string" || !isCount(t.msec)
        || typeof t.color !== "string" || !isDate(t.updatedAt)) return null
    // a running timer needs the time it started from
    const enabled = t.enabled === true && isDate(t.start)
    const countdown = t.kind === "countdown"
    if (countdown && !(isCount(t.durationMs) && t.durationMs >= 1000)) return null
    return {
        id: t.id as number,
        name: t.name,
        start: enabled ? t.start as string : "",
        msec: t.msec,
        color: t.color,
        enabled,
        addToTotal: t.addToTotal !== false,
        active: t.active === true,
        updatedAt: t.updatedAt,
        kind: countdown ? "countdown" : "stopwatch",
        durationMs: countdown ? t.durationMs as number : 0,
        sessions: Array.isArray(t.sessions) ? t.sessions.filter(isSession).slice(0, MAX_LOCAL_SESSIONS) : [],
    }
}

/** Turns anything read from the storage into valid data (at most one running and exactly one active timer). */
export function repairStopwatchData(saved: unknown): StopwatchStorageT {
    const data = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof StopwatchStorageT, unknown>>
    const ids = new Set<number>()
    const timers = (Array.isArray(data.timers) ? data.timers : [])
        .map(repairTimer)
        .filter((timer): timer is TimerT => !!timer && !ids.has(timer.id) && !!ids.add(timer.id))
        .slice(0, MAX_TIMERS)
    // only the first running timer keeps running
    const runningId = timers.find(timer => timer.enabled)?.id
    const oneRunning = timers.map(timer => (timer.enabled && timer.id !== runningId ? { ...timer, enabled: false } : timer))

    const filters = (data.filters && typeof data.filters === "object" ? data.filters : {}) as Partial<Record<string, unknown>>
    const copiedTo = Array.isArray(data.copiedTo) ? data.copiedTo.filter((id): id is number => Number.isInteger(id)) : []
    return {
        timers: normalize(oneRunning),
        filters: {
            query: typeof filters.query === "string" ? filters.query.slice(0, 100) : "",
            order: TIMERS_ORDERS.some(o => o.value === filters.order) ? filters.order as StopwatchStorageT["filters"]["order"] : STOPWATCH_DEFAULTS.filters.order,
            limit: TIMERS_LIMITS.includes(filters.limit as number) ? filters.limit as number : STOPWATCH_DEFAULTS.filters.limit,
        },
        copiedTo: [...new Set(copiedTo)],
    }
}
