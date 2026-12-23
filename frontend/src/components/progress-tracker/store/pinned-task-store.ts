import { createPersistedStore } from "@/shared/lib/persisted-store"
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

/** What is saved on this device (under `wot:pinned-task`). */
type PinnedTaskStorageT = {
    pinned: PinnedTaskT | null
    collapsed: boolean
    /** Top-left corner of the floating timer, null until it is dragged (it then sits in its default corner). */
    position: FloatingPositionT | null
}

type PinnedTaskStore = PinnedTaskStorageT & {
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
/** Turns anything read from the storage into valid data. */
export function repairPinnedTask(saved: unknown): PinnedTaskStorageT {
    const p = (saved && typeof saved === "object" ? saved : {}) as Partial<PinnedTaskStorageT>
    const pinned = p.pinned && typeof p.pinned.task?.id === "number" && typeof p.pinned.trackerId === "number"
        && typeof p.pinned.userId === "number" && typeof p.pinned.trackerTitle === "string"
        ? { ...p.pinned, trackerActive: p.pinned.trackerActive !== false }
        : null
    const position = p.position && Number.isFinite(p.position.x) && Number.isFinite(p.position.y) ? { x: p.position.x, y: p.position.y } : null
    return { pinned, position, collapsed: p.collapsed === true }
}

export const usePinnedTaskStore = createPersistedStore<PinnedTaskStore, PinnedTaskStorageT>(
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
            name: "pinned-task",
            version: 1,
            save: ({ pinned, collapsed, position }) => ({ pinned, collapsed, position }),
            repair: repairPinnedTask,
        },
)
