"use client"
import { useSyncExternalStore } from "react"
import type { TaskTypes } from "@/shared/types";

/** How often a running timer is redrawn. The big timer shows tenths of a second. */
const TICK_MS = 100

type TimedTask = Pick<TaskTypes, "enabled" | "archived" | "start" | "milliseconds">

/**
 * One interval for the whole page, however many timers are on screen.
 * It runs only while at least one running timer is subscribed to it.
 */
let now = Date.now()
let intervalId: ReturnType<typeof setInterval> | undefined
const listeners = new Set<() => void>()

const subscribeToClock = (listener: () => void): (() => void) => {
    listeners.add(listener)

    if (listeners.size === 1) {
        now = Date.now()
        intervalId = setInterval(() => {
            now = Date.now()
            listeners.forEach((notify) => notify())
        }, TICK_MS)
    }

    return () => {
        listeners.delete(listener)
        if (listeners.size === 0) {
            clearInterval(intervalId)
            intervalId = undefined
        }
    }
}

// A timer that is not running subscribes to nothing.
const subscribeToNothing = (): (() => void) => () => { }
const getClock = (): number => now
const getServerClock = (): number => 0

/** True when the time of the task is growing right now. */
export const isTaskRunning = (task: TimedTask | null | undefined): task is TimedTask =>
    !!task && task.enabled && !task.archived

/**
 * Time of a task in milliseconds at the moment `at`:
 * a running task counts from its `start`, a stopped one keeps the stored `milliseconds`.
 */
export const getTaskElapsed = (task: TimedTask, at: number = Date.now()): number => {
    if (!task.enabled) return task.milliseconds

    const start = new Date(task.start).getTime()
    // A missing or broken `start` must not show NaN or a negative time.
    return Number.isNaN(start) ? task.milliseconds : Math.max(0, at - start)
}

/**
 * Live time of a task in milliseconds.
 *
 * The time is always calculated from the task's `start`, so it stays correct when the tab was in
 * the background, and the interval is not recreated when the task changes: it starts when the
 * task starts running and stops when it stops.
 *
 * @param task The task to show. `null` gives 0.
 * @param live Pass `false` to freeze the timer (for example when the tracker is closed).
 */
export function useTaskTimer(task: TaskTypes | null | undefined, live: boolean = true): number {
    const running = live && isTaskRunning(task)

    const clock = useSyncExternalStore(
        running ? subscribeToClock : subscribeToNothing,
        getClock,
        getServerClock
    )

    if (!task) return 0
    if (!running) return task.milliseconds

    // While nobody listens, `clock` is the time of the last tick, maybe minutes old. This render is
    // the one that starts the clock, so it reads the real time once instead of showing 00:00:00.
    return getTaskElapsed(task, listeners.size === 0 ? undefined : clock)
}
