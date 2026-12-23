import { toImage, type BackendImageT } from "@/shared/api/backend"
import type { TrackerTypes, TrackerTypeT, ImageTypes, StatusTypes, TaskTypes } from "@/shared/types"

/** A tracker of the new API (backend/trackers/serializers.py `TrackerSerializer`). */
export type BackendTrackerT = {
    id: number
    title: string
    type: TrackerTypeT
    description: string
    cover: BackendImageT | null
    status: "active" | "pending" | "completed" | "closed"
    archived: boolean
    count_in_progress: boolean
    show_quote: boolean
    quote_category: string
    quote_language: string
    pinned_quote_id: number | null
    created_at: string
    updated_at: string
}

/** A task of the new API (`TaskSerializer`): the server keeps the timer. */
export type BackendTaskT = {
    id: number
    tracker_id: number
    title: string
    note: string
    color: string
    status: BackendTrackerT["status"]
    archived: boolean
    is_current: boolean
    is_running: boolean
    started_at: string | null
    /** The recorded time; the running time is added on stop. */
    duration_ms: number
    elapsed_ms: number
    created_at: string
    updated_at: string
}

/** "active" -> "Active" (the frontend's statuses). */
export const toStatus = (status: string): StatusTypes =>
    (status.charAt(0).toUpperCase() + status.slice(1)) as StatusTypes

/** "Active" -> "active" (the API's statuses); "All" stays "all". */
export const fromStatus = (status: string): BackendTrackerT["status"] => status.toLowerCase() as BackendTrackerT["status"]

const NO_IMAGE: ImageTypes = toImage(null, "")

/** A tracker of the new API, in the frontend's shape. */
export function toTracker(tracker: BackendTrackerT): TrackerTypes {
    return {
        id: tracker.id,
        title: tracker.title,
        type: tracker.type,
        user: 0,
        image: tracker.cover ? toImage(tracker.cover, "") : NO_IMAGE,
        description: tracker.description,
        update: tracker.updated_at,
        timestamp: tracker.created_at,
        is_quote_visible: tracker.show_quote,
        quote_pinned: tracker.pinned_quote_id !== null,
        quote_id: tracker.pinned_quote_id ?? 0,
        quote_category: tracker.quote_category,
        // a language code ("en"); the language select reads it as it is
        quote_language: tracker.quote_language,
        status: toStatus(tracker.status),
        add_to_progress: tracker.count_in_progress,
        archived: tracker.archived,
    }
}

/**
 * A task of the new API, in the frontend's shape. The page counts a running task from `start` (see
 * useTaskTimer: elapsed = now - start), so `start` is set back by the time recorded before this run.
 */
export function toTask(task: BackendTaskT): TaskTypes {
    const start = task.started_at ? new Date(Date.parse(task.started_at) - task.duration_ms).toUTCString() : ""
    return {
        id: task.id,
        timestamp: task.created_at,
        update: task.updated_at,
        status: toStatus(task.status),
        tracker: task.tracker_id,
        title: task.title,
        note: task.note,
        color: task.color,
        milliseconds: task.duration_ms,
        enabled: task.is_running,
        archived: task.archived,
        start,
        end: "",
        active: task.is_current,
    }
}

/** The fields of a task the API changes (PATCH) or creates (POST). */
export const toTaskFields = (task: TaskTypes) => ({
    title: task.title,
    note: task.note ?? "",
    color: task.color || "black",
    status: fromStatus(task.status === "All" ? "Active" : task.status),
    archived: task.archived,
    duration_ms: Math.max(0, Math.round(task.milliseconds || 0)),
})
