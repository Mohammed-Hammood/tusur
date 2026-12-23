import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import { AppRoutes } from "@/shared/routes"
import type { TrackersFiltersTypes, TrackerTypes, TrackerTypeT, StatusTypes, TaskTypes } from "@/shared/types"
import { fromStatus, toTracker, toTask, toTaskFields, type BackendTrackerT, type BackendTaskT } from "../lib/trackers-adapter"
import { fetchTrackerTasks, trackerIdOf } from "../queries/trackers-api"

/** What the tracker form saves: `id` 0 adds a new tracker, otherwise it updates that one. `image` is the id of the cover. */
export type SaveTrackerInput = {
    id: number
    user: number
    image: number
    title: string
    type: TrackerTypeT
    description: string
    status: StatusTypes
    is_quote_visible: boolean
    quote_category: string
    /** A language code ("en"...), or "all": quotes in any language. */
    quote_language: string
    add_to_progress: boolean
}

/** The saved tracker (`tracker_id` to open it). `trackers` is empty: the lists reload (useInvalidateTrackers). */
export type TrackersResponse = { trackers: TrackerTypes[]; tracker_id: number; tracker: TrackerTypes }

/** Adds a new tracker (POST /trackers) or updates one (PATCH /trackers/<id>). */
export const saveTracker = async (tracker: SaveTrackerInput, _filters: TrackersFiltersTypes, token: string | null): Promise<TrackersResponse> => {
    const body = {
        title: tracker.title,
        type: tracker.type,
        description: tracker.description,
        cover_id: tracker.image || null,
        status: fromStatus(tracker.status),
        show_quote: tracker.is_quote_visible,
        quote_category: tracker.quote_category === "all" ? "" : tracker.quote_category,
        quote_language: tracker.quote_language || "all",
        count_in_progress: tracker.add_to_progress,
    }
    const saved = await request<BackendTrackerT>(tracker.id ? Endpoints.trackerDetail(tracker.id) : Endpoints.trackersCreate, {
        method: tracker.id ? "PATCH" : "POST",
        body,
        token,
    })
    return { trackers: [], tracker_id: saved.id, tracker: toTracker(saved) }
}

/** Deletes a tracker (with its tasks). */
export const deleteTracker = (tracker: TrackerTypes, _filters: TrackersFiltersTypes, token: string | null) =>
    request<void>(Endpoints.trackerDetail(tracker.id), { method: "DELETE", token })

/** The tasks of a tracker after a change. */
export type TasksResponse = { tasks: TaskTypes[]; tasks_count?: number }

/**
 * Adds a task (POST), changes one (PUT: its fields, also to archive / restore it) or deletes one (DELETE),
 * then answers the tasks of the list `url` (`Endpoints.tracker(...)`: the tasks of the tracker, active or archived).
 */
export const saveTask = async (
    url: string,
    method: "POST" | "PUT" | "DELETE",
    task: TaskTypes,
    token: string | null,
): Promise<TasksResponse> => {
    if (method === "POST") {
        // added stopped and made the current task of the tracker
        await request<BackendTaskT>(url.split("?")[0], { method: "POST", body: toTaskFields(task), token })
    } else if (method === "PUT") {
        await request<BackendTaskT>(Endpoints.task(task.id), { method: "PATCH", body: toTaskFields(task), token })
    } else {
        await request<void>(Endpoints.task(task.id), { method: "DELETE", token })
    }
    const tasks = await fetchTrackerTasks(url, token)
    return { tasks, tasks_count: tasks.length }
}

/** Starts the timer of a task (the server stops the one running elsewhere and makes this one current). */
export const startTask = async (taskId: number, token: string | null) =>
    toTask(await request<BackendTaskT>(Endpoints.taskAction(taskId, "start"), { method: "POST", token }))

/** Stops the timer of a task: the server adds the running time to it. */
export const stopTask = async (taskId: number, token: string | null) =>
    toTask(await request<BackendTaskT>(Endpoints.taskAction(taskId, "stop"), { method: "POST", token }))

/** Makes a task the current one of its tracker (its timer is not started). */
export const selectTask = async (taskId: number, token: string | null) =>
    toTask(await request<BackendTaskT>(Endpoints.taskAction(taskId, "select"), { method: "POST", token }))

/** Back to zero: stops the timer (if it runs) and clears the recorded time. */
export const resetTask = async (task: TaskTypes, token: string | null) => {
    if (task.enabled) await stopTask(task.id, token)
    return toTask(await request<BackendTaskT>(Endpoints.task(task.id), { method: "PATCH", body: { duration_ms: 0 }, token }))
}

/** The tracker of a tasks url (for the callers that only have `url`). */
export { trackerIdOf }

export type TrackersAnalyticsInput = {
    startDate: string
    endDate: string
    /** "alltrackers": every tracker. "alltasks": the tracker `trackerId` only. */
    type: "alltasks" | "alltrackers"
    /** 0 for all trackers. */
    trackerId: number
}

export type TrackerMilliseconds = { id: number; title: string; milliseconds: number }

export type TrackersAnalyticsResponse = {
    limited_period: number
    total_milliseconds: number
    active_task?: TaskTypes
    tasks_count: number
    trackers_count: number
    total_trackers: TrackerMilliseconds[]
}

/** "2026-11-28T…" or any date text -> "2026-11-28" (the API's dates). */
const isoDay = (value: string): string => {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? value.slice(0, 10) : date.toISOString().slice(0, 10)
}

type BackendAnalyticsT = {
    total_ms: number
    period_ms: number
    trackers: { tracker_id: number; title: string; period_ms: number }[]
    running_task: BackendTaskT | null
    tasks_count: number
    trackers_count: number
}

/** The time spent in a period (GET /trackers/analytics), in the shape the analytics modal shows. */
export const fetchTrackersAnalytics = async ({ startDate, endDate, type, trackerId }: TrackersAnalyticsInput, token: string | null): Promise<TrackersAnalyticsResponse> => {
    const data = await request<BackendAnalyticsT>(
        Endpoints.trackerAnalytics({ start: isoDay(startDate), end: isoDay(endDate), trackerId: type === "alltasks" ? trackerId : undefined }),
        { token },
    )
    return {
        limited_period: data.period_ms,
        total_milliseconds: data.total_ms,
        active_task: data.running_task ? toTask(data.running_task) : undefined,
        tasks_count: data.tasks_count,
        trackers_count: data.trackers_count,
        total_trackers: data.trackers.map((tracker) => ({ id: tracker.tracker_id, title: tracker.title, milliseconds: tracker.period_ms })),
    }
}

/** Pins (`quoteId`) or unpins (`null`) the quote of a tracker. */
export const pinTrackerQuote = async (trackerId: number, quoteId: number | null, token: string | null) =>
    toTracker(await request<BackendTrackerT>(Endpoints.trackerDetail(trackerId), { method: "PATCH", body: { pinned_quote_id: quoteId }, token }))

/** A secret link of a tracker, as its owner sees it (`ShareLinkSerializer`). */
export type ShareLinkT = {
    id: number
    /** Who the link is for ("For my teacher"); may be empty. */
    name: string
    token: string
    /** null: never expires. */
    expires_at: string | null
    is_expired: boolean
    views: number
    last_viewed_at: string | null
    created_at: string
}

/** The secret links of a tracker, newest first. */
export const fetchShareLinks = (trackerId: number, token: string | null) =>
    request<ShareLinkT[]>(Endpoints.trackerShareLinks(trackerId), { token })

/** Creates a secret link: anyone with it sees the tracker and all its tasks (read only). */
export const createShareLink = (trackerId: number, link: { name: string; expires_at: string | null }, token: string | null) =>
    request<ShareLinkT>(Endpoints.trackerShareLinks(trackerId), { method: "POST", body: link, token })

/** Deletes a secret link: it stops working at once. */
export const deleteShareLink = (trackerId: number, linkId: number, token: string | null) =>
    request<void>(Endpoints.trackerShareLink(trackerId, linkId), { method: "DELETE", token })

/** The address people open: the shared page of the link. */
export const shareLinkUrl = (linkToken: string): string =>
    `${window.location.origin}${AppRoutes.progressTracker}/shared/${linkToken}`

/** A JSON export of all the trackers with their tasks (GET /trackers/export), saved as a file. */
export const downloadTrackers = async (token: string | null) => {
    saveJsonFile(await request<object>(`${Endpoints.trackersCreate}/export`, { token }), "trackers")
}

type ExportedFileT = { trackers?: unknown } | null

/** Thrown when a picked file is not an export of trackers. `message` is a key of progress-tracker.json. */
export class TrackersFileError extends Error {}

/**
 * Adds the trackers of an exported file as new trackers (POST /trackers/import). Answers how many were added.
 */
export const importTrackers = async (text: string, token: string | null) => {
    let data: unknown
    try {
        data = JSON.parse(text)
    } catch {
        throw new TrackersFileError("trackers_import_error_not_json")
    }
    const trackers = Array.isArray(data) ? data : (data as ExportedFileT)?.trackers
    if (!Array.isArray(trackers) || trackers.length === 0) throw new TrackersFileError("trackers_import_error_no_trackers")
    return request<{ trackers: number; tasks: number }>(`${Endpoints.trackersCreate}/import`, { method: "POST", body: { trackers }, token })
}

/** Saves a JSON file (a name made of `prefix` and today's date). */
const saveJsonFile = (data: unknown, prefix: string) => {
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, "0")
    const href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }))
    const anchor = document.createElement("a")
    anchor.href = href
    anchor.download = `${prefix}-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(href)
}

/** The tasks of one tracker (active and archived) as a JSON file (GET /trackers/<id>/export). */
export const downloadTrackerTasks = async (trackerId: number, token: string | null) =>
    saveJsonFile(await request<object>(`${Endpoints.trackerDetail(trackerId)}/export`, { token }), `tracker-${trackerId}-tasks`)

/**
 * Adds the tasks of a file to the tracker (POST /trackers/<id>/import). The file can be an export of a tracker's tasks,
 * a list of tasks, or an export of all the trackers (their tasks are added). Answers how many were added.
 */
export const importTrackerTasks = async (trackerId: number, text: string, token: string | null) => {
    let data: unknown
    try {
        data = JSON.parse(text)
    } catch {
        throw new TrackersFileError("trackers_import_error_not_json")
    }
    const file = data as ({ tasks?: unknown } & ExportedFileT)
    const trackers = file?.trackers as { tasks?: unknown }[] | undefined
    const tasks = Array.isArray(data)
        ? data
        : Array.isArray(file?.tasks)
            ? file.tasks
            : Array.isArray(trackers)
                ? trackers.flatMap((tracker) => (Array.isArray(tracker?.tasks) ? tracker.tasks : []))
                : null
    if (!tasks || tasks.length === 0) throw new TrackersFileError("tasks_import_error_no_tasks")
    return request<{ trackers: number; tasks: number }>(`${Endpoints.trackerDetail(trackerId)}/import`, {
        method: "POST",
        body: { tasks },
        token,
    })
}
