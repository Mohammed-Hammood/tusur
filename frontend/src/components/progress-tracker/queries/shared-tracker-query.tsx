"use client"
import { useEffect, useMemo } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useApiErrorHandler } from "@/components/shared/hooks"
import { ApiError } from "@/shared/api/request"
import type { TaskTypes } from "@/shared/types"
import { fetchSharedTracker } from "./trackers-api"

/** How often the page asks again, so the viewer sees the changes of the owner. */
const POLL_INTERVAL_MS = 10_000

const isExpired = (error: unknown): boolean => error instanceof ApiError && error.status === 410

/**
 * A shared tracker (the page of the share link): the tracker, all its tasks, the running task and the owner.
 * `url` is `Endpoints.trackerByToken(...)`; it is refreshed every 10 seconds. When the link expires
 * (410) `expired` turns true and the refreshes stop; a deleted link (404) opens the 404 page.
 */
export const SharedTrackerQuery = (url: string) => {
    // Quiet: a 404 (wrong or deleted token) opens the 404 page, a 401 logs out; no toast for a failed refresh.
    const handleError = useApiErrorHandler({ silent: true })

    const { data, isPending, isFetching, error } = useQuery({
        queryKey: [url],
        queryFn: fetchSharedTracker,
        refetchInterval: (query) => (isExpired(query.state.error) ? false : POLL_INTERVAL_MS),
        placeholderData: keepPreviousData,
        retry: 0,
    })

    const expired = isExpired(error)

    useEffect(() => {
        if (error && !isExpired(error)) handleError(error)
    }, [error, handleError])

    const tasks = useMemo<TaskTypes[]>(() => (expired ? [] : data?.tasks ?? []), [data, expired])
    const activeTask = useMemo<TaskTypes | null>(() => tasks.find((task) => task.active) ?? null, [tasks])

    return {
        tracker: expired ? null : data?.tracker ?? null,
        tasks,
        activeTask,
        owner: expired ? null : data?.owner ?? null,
        expiresAt: data?.expires_at ?? null,
        expired,
        isLoading: isPending,
        isFetching,
    }
}
