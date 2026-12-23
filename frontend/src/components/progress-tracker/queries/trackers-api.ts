import { request, type AuthQueryCtx, type QueryCtx } from "@/shared/api/request"
import { toQuote, type BackendAuthorT, type BackendPageT, type BackendQuoteT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"
import type { TrackerTypes, QuoteTypes, TaskTypes } from "@/shared/types"
import { toTracker, toTask, type BackendTrackerT, type BackendTaskT } from "../lib/trackers-adapter"

export type TasksTitlesResponse = { tasks_titles: string[] }

/** The titles of the tasks of a tracker, offered as suggestions in the task form. */
export const fetchTasksTitles = async (trackerId: number, token: string | null): Promise<TasksTitlesResponse> =>
    ({ tasks_titles: await request<string[]>(Endpoints.tasks_getTitles({ tracker_id: trackerId }), { token }) })

export type TrackersListResponse = {
    trackers: TrackerTypes[]
    trackers_count: number
    completed_trackers_count: number
    trackers_included_in_progress_count: number
}

/** One page of the trackers of the logged in user (the url with the filters is the query key), and the progress. */
export const fetchTrackers = async ({ queryKey, token, signal }: AuthQueryCtx): Promise<TrackersListResponse> => {
    const [page, progress] = await Promise.all([
        request<BackendPageT<BackendTrackerT>>(queryKey[0], { token, signal }),
        request<{ total: number; completed: number }>(Endpoints.trackersProgress, { token, signal }),
    ])
    return {
        trackers: page.items.map(toTracker),
        trackers_count: page.count,
        completed_trackers_count: progress.completed,
        trackers_included_in_progress_count: progress.total,
    }
}

export type SharedTrackerResponse = {
    tracker: TrackerTypes
    /** All the tasks, the archived ones too (the page filters them). */
    tasks: TaskTypes[]
    tasks_count: number
    quote: QuoteTypes | null
    owner: BackendAuthorT
    /** null: the link never expires. */
    expires_at: string | null
}

/** A tracker and its tasks by the share token. Public: no login needed. 410: the link has expired. */
export const fetchSharedTracker = async ({ queryKey, signal }: QueryCtx): Promise<SharedTrackerResponse> => {
    const shared = await request<{
        tracker: BackendTrackerT
        tasks: BackendTaskT[]
        owner: BackendAuthorT
        expires_at: string | null
    }>(queryKey[0], { signal })
    return {
        tracker: toTracker(shared.tracker),
        tasks: shared.tasks.map(toTask),
        tasks_count: shared.tasks.length,
        quote: null,
        owner: shared.owner,
        expires_at: shared.expires_at,
    }
}

/** Counts one opening of the shared page (not its refreshes). Errors don't matter to the viewer. */
export const markSharedTrackerViewed = (linkToken: string, token: string | null) =>
    request<void>(Endpoints.trackerSharedViewed(linkToken), { method: "POST", token }).catch(() => undefined)

export type TrackerDetailResponse = {
    tracker: TrackerTypes
    tasks: TaskTypes[]
    tasks_count: number
    quote: QuoteTypes | null
}

/** The id of the tracker of a tasks url (`Endpoints.tracker`: `.../trackers/<id>/tasks?...`). */
export const trackerIdOf = (tasksUrl: string): number => Number(tasksUrl.split("?")[0].match(/\/trackers\/(\d+)\/tasks$/)?.[1])

/** The tasks of a tracker (`url`: `Endpoints.tracker(...)`, active or archived ones). */
export const fetchTrackerTasks = async (url: string, token: string | null, signal?: AbortSignal): Promise<TaskTypes[]> =>
    (await request<BackendPageT<BackendTaskT>>(url, { token, signal })).items.map(toTask)

/** A tracker with its tasks (active or archived, depending on the url: `Endpoints.tracker(...)`) and its quote. */
export const fetchTrackerDetail = async ({ queryKey, token, signal }: AuthQueryCtx): Promise<TrackerDetailResponse> => {
    const trackerId = trackerIdOf(queryKey[0])
    const [tracker, tasks, quote] = await Promise.all([
        request<BackendTrackerT>(Endpoints.trackerDetail(trackerId), { token, signal }),
        fetchTrackerTasks(queryKey[0], token, signal),
        // 204: no quote (hidden, or none matches)
        request<BackendQuoteT | undefined>(Endpoints.trackerQuote(trackerId), { token, signal }),
    ])
    return { tracker: toTracker(tracker), tasks, tasks_count: tasks.length, quote: quote ? toQuote(quote) : null }
}
