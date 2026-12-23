import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import type { HistoryRunT } from "../lib/history"
import type { TimerT, TimerValuesT } from "../lib/timers"

/** A timer of the API (backend/stopwatch/serializers.py). */
export type ApiTimerT = {
    id: number
    name: string
    color: string
    kind: "stopwatch" | "countdown"
    duration_ms: number
    elapsed_ms: number
    running_since: string | null
    add_to_total: boolean
    is_active: boolean
    created_at: string
    updated_at: string
}

/** What every endpoint of the timers answers (and the websocket event `stopwatch.timers`). */
export type ApiTimersStateT = { items: ApiTimerT[]; count: number; server_time: string; revision: number }

export type TimersStateT = {
    timers: TimerT[]
    /** Add it to `Date.now()` to get the server's time (the running timers are measured with it). */
    clockOffset: number
    revision: number
}

type ApiSessionsT = {
    items: { id: number; started_at: string; ended_at: string; duration_ms: number }[]
    count: number
    total_ms: number
    sessions_count: number
}

/**
 * The page keeps "start = when it would have started to show that time" (see lib/timers.ts);
 * the API keeps the runs before (`elapsed_ms`) and the start of the current run.
 */
export function toTimer(timer: ApiTimerT): TimerT {
    const running = !!timer.running_since
    return {
        id: timer.id,
        name: timer.name,
        color: timer.color,
        kind: timer.kind,
        durationMs: timer.duration_ms,
        msec: timer.elapsed_ms,
        enabled: running,
        start: running ? new Date(Date.parse(timer.running_since!) - timer.elapsed_ms).toISOString() : "",
        addToTotal: timer.add_to_total,
        active: timer.is_active,
        updatedAt: timer.updated_at,
    }
}

export function toTimersState(state: ApiTimersStateT): TimersStateT {
    return {
        timers: state.items.map(toTimer),
        clockOffset: Date.parse(state.server_time) - Date.now(),
        revision: state.revision,
    }
}

/** The fields of the API for a timer (create, edit, import). */
export function toApiValues(values: TimerValuesT & { addToTotal?: boolean }) {
    return {
        name: values.name,
        color: values.color,
        kind: values.kind,
        duration_ms: values.kind === "countdown" ? values.durationMs : 0,
        elapsed_ms: values.msec,
        ...(values.addToTotal !== undefined ? { add_to_total: values.addToTotal } : {}),
    }
}

const asState = (promise: Promise<ApiTimersStateT>) => promise.then(toTimersState)

export const stopwatchApi = {
    list: (token: string, signal?: AbortSignal) => asState(request(Endpoints.stopwatchTimers, { token, signal })),
    create: (token: string, values: TimerValuesT) =>
        asState(request(Endpoints.stopwatchTimers, { method: "POST", token, body: toApiValues(values) })),
    import: (token: string, timers: TimerT[]) =>
        asState(request(Endpoints.stopwatchImport, {
            method: "POST",
            token,
            body: {
                timers: timers.map((t) => toApiValues({
                    name: t.name, color: t.color, kind: t.kind, durationMs: t.durationMs, msec: t.msec, addToTotal: t.addToTotal,
                })),
            },
        })),
    update: (token: string, id: number, body: Partial<ReturnType<typeof toApiValues>>) =>
        asState(request(Endpoints.stopwatchTimer(id), { method: "PATCH", token, body })),
    remove: (token: string, id: number) => asState(request(Endpoints.stopwatchTimer(id), { method: "DELETE", token })),
    action: (token: string, id: number, action: "start" | "stop" | "reset" | "activate") =>
        asState(request(Endpoints.stopwatchTimerAction(id, action), { method: "POST", token })),
    /** The runs of the last 30 days, and the totals of all the runs. */
    sessions: async (token: string, id: number, signal?: AbortSignal) => {
        const data = await request<ApiSessionsT>(Endpoints.stopwatchSessions(id, 30), { token, signal })
        const runs: HistoryRunT[] = data.items.map((s) => ({
            id: String(s.id), start: Date.parse(s.started_at), end: Date.parse(s.ended_at), ms: s.duration_ms,
        }))
        return { runs, totalMs: data.total_ms, count: data.sessions_count }
    },
    clearSessions: (token: string, id: number) =>
        request<void>(`${Endpoints.stopwatchTimer(id)}/sessions`, { method: "DELETE", token }),
}
