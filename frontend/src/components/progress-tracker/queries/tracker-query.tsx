"use client"
import { useEffect, useMemo, useState } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { Endpoints } from "@/shared/constants"
import type { TrackerTypes, QuoteTypes, TasksFiltersT, TaskTypes } from "@/shared/types"
import { DefaultTasksFilters } from "../constants"
import { fetchTrackerDetail } from "./trackers-api"

/**
 * The tracker page: the tracker, its tasks and its quote.
 *
 * The server data is loaded with React Query (the url is the key, so the active and the archived tasks
 * are cached apart). The page edits the tracker and the tasks right away, before the server answers, so
 * they are kept in state and filled again whenever new data arrives. Nothing reloads in the background
 * (no refetch on focus), otherwise it would overwrite those edits; `refetch` brings the server's version
 * back when a save fails.
 */
export const TrackerQuery = () => {
    const { tracker_id } = useParams<{ tracker_id: string }>()
    const { token } = useAuth()
    // Quiet: a 404 opens the 404 page and a 401 logs out, but a failed load shows no toast (as before).
    const handleError = useApiErrorHandler({ silent: true })

    const [filters, setFilters] = useState<TasksFiltersT>(DefaultTasksFilters)
    const [tracker, setTracker] = useState<null | TrackerTypes>(null)
    const [tasks, setTasks] = useState<TaskTypes[]>([])
    const [quote, setQuote] = useState<null | QuoteTypes>(null)
    const [activeTask, setActiveTask] = useState<null | TaskTypes>(null)

    const url = Endpoints.tracker({ tracker_id, archivedTasks: filters.archived })

    const { data, error, isFetching, refetch } = useQuery({
        queryKey: [url],
        queryFn: (ctx) => fetchTrackerDetail({ ...ctx, token }),
        enabled: !!token,
        // While the other list (archived / active) loads, the page keeps showing the current one.
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        retry: 0,
    })

    useEffect(() => {
        if (error) handleError(error)
    }, [error, handleError])

    // New data from the server replaces what is on screen.
    useEffect(() => {
        if (!data) return
        setTracker(data.tracker)
        setTasks(data.tasks)
        setQuote(data.quote)
        // The archived list has no active task: the one on screen stays.
        const active = data.tasks.find((task) => task.active)
        if (active) setActiveTask(active)
    }, [data])

    // The page of tasks to show and how many tasks match the filters.
    const { queryset, tasks_count } = useMemo(() => {
        const getTime = (date: string) => new Date(date).getTime()
        const { page, limit, status, order } = filters

        const matching = tasks
            .filter((task) => status === "All" || task.status === status)
            .sort((a, b) => {
                if (order === "-update") return getTime(b.update) - getTime(a.update)
                // newest / oldest first: the order in which the tasks were created
                return order === "-id" ? b.id - a.id : a.id - b.id
            })

        return {
            queryset: matching.slice((page - 1) * limit, page * limit),
            tasks_count: matching.length,
        }
    }, [filters, tasks])

    const resetFilters = () => setFilters(DefaultTasksFilters)

    return {
        queryset,
        tasks_count,
        quote,
        tasks,
        loading: isFetching,
        url,
        tracker,
        activeTask,
        setActiveTask,
        setTracker,
        tracker_id,
        setTasks,
        filters,
        setFilters,
        resetFilters,
        refetch,
    }
}
