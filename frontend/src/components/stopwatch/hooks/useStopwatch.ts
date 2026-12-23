"use client"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Endpoints } from "@/shared/constants"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { useRealtimeEvent, type RealtimeEventT } from "@/shared/realtime"
import { stopwatchApi, toTimersState, type ApiTimersStateT, type TimersStateT } from "../api/stopwatch-api"
import * as ops from "../lib/timers"
import { elapsedOf, endsAt, isCountdown, isFinished, type TimerT, type TimerValuesT } from "../lib/timers"
import { prepareAlarm } from "../lib/alarm"
import { useStopwatchStore } from "../store"

export { elapsedOf, shownOf, isCountdown, isFinished } from "../lib/timers"
export type { TimerT, TimerValuesT } from "../lib/timers"

const TICK_MS = 100
/** A countdown that ended longer ago than this (the page was closed) is stopped without the alarm. */
const LATE_ALARM_MS = 60_000

export type StopwatchModeT = "device" | "account"

type Options = {
    /** A countdown reached zero. `late`: it ended while the page was closed (no sound then). */
    onCountdownEnd?: (timer: TimerT, late: boolean) => void
}

/** Timers worth copying to the account the first time (not just the empty default timer). */
const hasContent = (timers: TimerT[]) => timers.some((t) => t.name || t.msec > 0 || t.enabled || (t.sessions?.length ?? 0) > 0)

/**
 * State of the stopwatch page, in one of two places:
 * - `device` (logged out): the timers live in localStorage (the stopwatch store), with their history;
 * The list starts empty and every timer can be deleted, the last one too.
 * - `account` (logged in): the timers live on the server (backend/stopwatch). Every change is shown at once
 *   (the same rules, lib/timers.ts) and replaced by the answer of the server; the other devices of the user
 *   get the new state through the websocket. The running timer is measured with the server's clock.
 *   The first time, the timers of the device are copied to the (empty) account (once per user: timers deleted
 *   on the account later never come back from the device).
 * Only the active timer can run. A running timer keeps counting while the page is closed.
 */
export function useStopwatch({ onCountdownEnd }: Options = {}) {
    const { token, isAuthenticated, isLoading: authChecking, profile } = useAuth()
    const userId = profile?.id
    const mode: StopwatchModeT = isAuthenticated && token ? "account" : "device"
    const queryClient = useQueryClient()
    const handleError = useApiErrorHandler()

    // false on the server and until the saved data is read: the page shows a skeleton
    const loaded = useStopwatchStore((state) => state.loaded)
    const deviceTimers = useStopwatchStore((state) => state.timers)
    const loadDevice = useStopwatchStore((state) => state.load)
    useEffect(() => loadDevice(), [loadDevice])

    // --- account: the state of the server lives in the query cache ---
    const key = [Endpoints.stopwatchTimers, token ?? ""]
    const accountQuery = useQuery({
        queryKey: key,
        queryFn: ({ signal }) => stopwatchApi.list(token!, signal),
        enabled: mode === "account",
        staleTime: Infinity, // live through the websocket; reloaded after a reconnection
        retry: 1,
    })
    const accountState = mode === "account" ? accountQuery.data : undefined
    const clockOffset = accountState?.clockOffset ?? 0
    const clock = useCallback(() => Date.now() + clockOffset, [clockOffset])

    const timers = useMemo(() => (mode === "account" ? (accountState?.timers ?? []) : deviceTimers), [mode, accountState, deviceTimers])
    const [now, setNow] = useState(() => Date.now())
    const pending = useRef(0)

    /** The newest state of the server wins (answers and websocket events can arrive out of order). */
    const applyState = useCallback((state: TimersStateT) => {
        queryClient.setQueryData<TimersStateT>(key, (old) => (!old || state.revision >= old.revision ? state : old))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [queryClient, token])

    const send = useCallback((call: () => Promise<TimersStateT>) => {
        pending.current++
        return call()
            .then(applyState)
            .catch((error) => {
                handleError(error)
                void queryClient.invalidateQueries({ queryKey: key }) // back to what the server has
                throw error
            })
            .finally(() => pending.current--)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [applyState, handleError, queryClient, token])

    /** Applies a rule to the list: saved on the device, or shown at once and sent to the server. */
    const change = useCallback((rule: (list: TimerT[], at: number) => TimerT[], call?: (token: string) => Promise<TimersStateT>) => {
        const at = clock()
        setNow(at)
        if (mode === "device") {
            const store = useStopwatchStore.getState()
            store.setTimers(rule(store.timers, at))
            return Promise.resolve()
        }
        queryClient.setQueryData<TimersStateT>(key, (old) => (old ? { ...old, timers: rule(old.timers, at) } : old))
        return call ? send(() => call(token!)).catch(() => undefined) : Promise.resolve()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [clock, mode, queryClient, send, token])

    // The first visit with the account: the timers of this device go to the (empty) account, once.
    const copying = useRef(false)
    useEffect(() => {
        if (mode !== "account" || !loaded || !accountState || accountState.timers.length > 0 || !userId || copying.current) return
        const store = useStopwatchStore.getState()
        if (store.copiedTo.includes(userId)) return
        const local = store.timers
        store.markCopied(userId) // also when there is nothing to copy: the account starts empty
        if (!hasContent(local)) return
        copying.current = true
        // refused (a value the server rejects): the account stays empty, the device keeps its timers
        void send(() => stopwatchApi.import(token!, local)).catch(() => undefined).finally(() => (copying.current = false))
    }, [mode, loaded, accountState, send, token, userId])

    // Other devices of the user changed the timers; after a reconnection the state is reloaded.
    const onEvent = useCallback((event: RealtimeEventT) => {
        if (mode !== "account") return
        if (event.event === "socket.reconnected") void queryClient.invalidateQueries({ queryKey: key })
        // while a change of this page is on its way, its answer brings the newest state
        if (event.event === "stopwatch.timers" && pending.current === 0) {
            applyState(toTimersState(event.payload as unknown as ApiTimersStateT))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mode, queryClient, applyState, token])
    useRealtimeEvent(onEvent)

    const active = timers.find((item) => item.active) ?? timers[0]
    const ready = loaded && !authChecking && (mode === "device" || !!accountState)

    // --- the clock ticks while a timer runs; a countdown that reaches zero stops (and rings) ---
    const latest = useRef({ timers, onCountdownEnd, finish: (_t: TimerT, _at: number) => {} })
    const finishing = useRef<number | null>(null)

    const finish = useCallback((timer: TimerT, at: number) => {
        const end = endsAt(timer) ?? at
        void change(
            (list) => list.map((item) => (item.id === timer.id ? ops.stopped(item, end) : item)),
            (tk) => stopwatchApi.action(tk, timer.id, "stop"),
        )
        latest.current.onCountdownEnd?.(timer, at - end > LATE_ALARM_MS)
    }, [change])

    useEffect(() => {
        latest.current = { timers, onCountdownEnd, finish }
        if (!timers.some((t) => t.enabled && t.id === finishing.current)) finishing.current = null
    })

    const running = timers.some((item) => item.enabled)
    useEffect(() => {
        if (!running) return
        const id = setInterval(() => {
            const at = clock()
            setNow(at)
            const done = latest.current.timers.find((t) => t.enabled && isFinished(t, at))
            if (done && finishing.current !== done.id) {
                finishing.current = done.id
                latest.current.finish(done, at)
            }
        }, TICK_MS)
        return () => clearInterval(id)
    }, [running, clock])

    // --- actions (the same for both modes) ---
    const toggle = useCallback(() => {
        if (!active) return
        if (!active.enabled && isCountdown(active)) prepareAlarm() // a click: sound and notifications are allowed now
        void change(ops.toggleActive, (tk) => stopwatchApi.action(tk, active.id, active.enabled ? "stop" : "start"))
    }, [active, change])

    const resetActive = useCallback(() => {
        if (active) void change(ops.resetActive, (tk) => stopwatchApi.action(tk, active.id, "reset"))
    }, [active, change])

    const select = useCallback((id: number) => {
        if (active?.id !== id) void change((list, at) => ops.select(list, id, at), (tk) => stopwatchApi.action(tk, id, "activate"))
    }, [active, change])

    const add = useCallback((values: TimerValuesT) => {
        // the account gives the id: no timer shown before the answer
        if (mode === "account") return void send(() => stopwatchApi.create(token!, values)).catch(() => undefined)
        void change((list, at) => ops.add(list, values, at))
    }, [mode, send, token, change])

    const edit = useCallback((id: number, values: TimerValuesT) => {
        void change((list, at) => ops.edit(list, id, values, at), (tk) => stopwatchApi.update(tk, id, {
            name: values.name, color: values.color, kind: values.kind,
            duration_ms: values.kind === "countdown" ? values.durationMs : 0,
            elapsed_ms: values.kind === "countdown" ? Math.min(values.msec, values.durationMs) : values.msec,
        }))
    }, [change])

    const remove = useCallback((id: number) => {
        void change((list) => ops.remove(list, id), (tk) => stopwatchApi.remove(tk, id))
    }, [change])

    const toggleTotal = useCallback((id: number) => {
        const timer = timers.find((t) => t.id === id)
        if (timer) void change((list, at) => ops.toggleTotal(list, id, at), (tk) => stopwatchApi.update(tk, id, { add_to_total: !timer.addToTotal }))
    }, [timers, change])

    /** Adds the timers of a JSON file. Rejects when the server refuses them (the error is already shown). */
    const importTimers = useCallback(async (imported: TimerT[]) => {
        if (mode === "account") {
            await send(() => stopwatchApi.import(token!, imported))
            return
        }
        await change((list, at) => ops.importInto(list, imported, at))
    }, [mode, send, token, change])

    /** Deletes the runs of a timer (its time stays). */
    const clearHistory = useCallback(async (id: number) => {
        if (mode === "account") {
            await stopwatchApi.clearSessions(token!, id).catch((error) => {
                handleError(error)
                throw error
            })
            await queryClient.invalidateQueries({ queryKey: ["stopwatch-sessions", id] })
            return
        }
        await change((list) => ops.clearHistory(list, id))
    }, [mode, token, handleError, queryClient, change])

    const totalMsec = timers.reduce((sum, item) => (item.addToTotal ? sum + elapsedOf(item, now) : sum), 0)

    return {
        mode,
        ready,
        /** The account could not be loaded (the API is down): `retry` tries again. */
        error: mode === "account" && accountQuery.isError,
        retry: () => void accountQuery.refetch(),
        timers,
        active,
        now,
        totalMsec,
        toggle,
        resetActive,
        select,
        add,
        edit,
        remove,
        toggleTotal,
        importTimers,
        clearHistory,
    }
}
