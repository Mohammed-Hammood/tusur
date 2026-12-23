"use client"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/components/shared/hooks"
import { stopwatchApi } from "../api/stopwatch-api"
import { elapsedOf, type TimerT } from "../lib/timers"
import type { HistoryRunT } from "../lib/history"
import type { StopwatchModeT } from "./useStopwatch"

export type TimerHistoryT = {
    /** The runs, newest first (the account: the last 30 days), the current run first when it runs. */
    runs: HistoryRunT[]
    /** All the runs ever (the device: the ones it kept). */
    totalMs: number
    count: number
    loading: boolean
    error: boolean
}

/** The current run of a running timer, as a run of the history. */
function ongoingRun(timer: TimerT, now: number): HistoryRunT | null {
    if (!timer.enabled) return null
    const start = new Date(timer.start).getTime() + timer.msec
    return { id: "ongoing", start, end: start + (elapsedOf(timer, now) - timer.msec), ms: elapsedOf(timer, now) - timer.msec, ongoing: true }
}

/** The history of a timer: from the device (`timer.sessions`) or from the account (loaded when the modal opens). */
export function useTimerHistory(timer: TimerT, mode: StopwatchModeT, now: number): TimerHistoryT {
    const { token } = useAuth()
    const query = useQuery({
        // `updatedAt` changes when a run ends: the history is loaded again
        queryKey: ["stopwatch-sessions", timer.id, timer.updatedAt, token ?? ""],
        queryFn: ({ signal }) => stopwatchApi.sessions(token!, timer.id, signal),
        enabled: mode === "account" && !!token,
        retry: 1,
    })

    const ongoing = ongoingRun(timer, now)
    const withOngoing = (runs: HistoryRunT[]) => (ongoing ? [ongoing, ...runs] : runs)

    if (mode === "device") {
        const runs = (timer.sessions ?? []).map((s, i) => ({ id: String(i), start: Date.parse(s.start), end: Date.parse(s.end), ms: s.ms }))
        return {
            runs: withOngoing(runs),
            totalMs: runs.reduce((sum, r) => sum + r.ms, 0) + (ongoing?.ms ?? 0),
            count: runs.length + (ongoing ? 1 : 0),
            loading: false,
            error: false,
        }
    }
    return {
        runs: withOngoing(query.data?.runs ?? []),
        totalMs: (query.data?.totalMs ?? 0) + (ongoing?.ms ?? 0),
        count: (query.data?.count ?? 0) + (ongoing ? 1 : 0),
        loading: query.isPending,
        error: query.isError,
    }
}
