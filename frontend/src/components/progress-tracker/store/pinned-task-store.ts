import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { TaskTypes } from "@/shared/types"

export type PinnedTaskT = {
    task: TaskTypes
    trackerId: number
    trackerTitle: string
    /** False when the tracker is completed or closed: its timer cannot be started. */
    trackerActive: boolean
    /** The account that pinned it: another account on this device does not see it. */
    userId: number
}

export type FloatingPositionT = { x: number; y: number }

type PinnedTaskStore = {
    pinned: PinnedTaskT | null
    collapsed: boolean
    /** Top-left corner of the floating timer, null until it is dragged (it then sits in its default corner). */
    position: FloatingPositionT | null
    /** Only one task is pinned: pinning another one replaces it. */
    pin: (pinned: PinnedTaskT) => void
    unpin: () => void
    /** Keeps the pinned task in step with the tracker page (only when it is the same task). */
    syncTask: (task: TaskTypes) => void
    /** Keeps the status of the pinned task's tracker in step with the tracker page. */
    syncTracker: (trackerId: number, trackerActive: boolean, trackerTitle: string) => void
    setCollapsed: (collapsed: boolean) => void
    setPosition: (position: FloatingPositionT | null) => void
}

/** The task timer pinned on screen (a floating timer on every page), saved on this device. */
export const usePinnedTaskStore = create<PinnedTaskStore>()(
    persist(
        (set) => ({
            pinned: null,
            collapsed: false,
            position: null,
            pin: (pinned) => set({ pinned, collapsed: false }),
            unpin: () => set({ pinned: null }),
            syncTask: (task) =>
                set((state) => (state.pinned && state.pinned.task.id === task.id ? { pinned: { ...state.pinned, task } } : state)),
            syncTracker: (trackerId, trackerActive, trackerTitle) =>
                set((state) => (state.pinned && state.pinned.trackerId === trackerId ? { pinned: { ...state.pinned, trackerActive, trackerTitle } } : state)),
            setCollapsed: (collapsed) => set({ collapsed }),
            setPosition: (position) => set({ position }),
        }),
        {
            name: "pinned-task-timer",
            // Whatever is in localStorage is checked, so broken data cannot crash the app.
            merge: (persisted, current) => {
                const p = (persisted ?? {}) as Partial<PinnedTaskStore>
                const pinned = p.pinned && typeof p.pinned.task?.id === "number" && typeof p.pinned.trackerId === "number"
                    ? { ...p.pinned, trackerActive: p.pinned.trackerActive !== false }
                    : null
                const position = p.position && Number.isFinite(p.position.x) && Number.isFinite(p.position.y) ? p.position : null
                return { ...current, pinned, position, collapsed: p.collapsed === true }
            },
        }
    )
)
