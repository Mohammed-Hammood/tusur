"use client"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/components/shared/hooks"
import { Endpoints } from "@/shared/constants"
import type { TrackersFiltersTypes } from "@/shared/types"
import { DefaultTrackersFilters } from "../constants"
import { fetchTrackers, type TrackersListResponse } from "./trackers-api"

const EMPTY_TRACKERS: TrackersListResponse = {
    trackers: [],
    trackers_count: 0,
    completed_trackers_count: 0,
    trackers_included_in_progress_count: 0,
}

/** The trackers list of the logged in user. Reloaded by `useInvalidateTrackers` after a tracker is saved or deleted. */
export const TrackersQuery = () => {
    const { token } = useAuth()
    const [filters, setFilters] = useState<TrackersFiltersTypes>(DefaultTrackersFilters)
    const url = Endpoints.trackersList(filters)

    const { isFetching, data, isLoading, refetch } = useQuery({
        queryKey: [url],
        queryFn: (ctx) => fetchTrackers({ ...ctx, token }),
        initialData: EMPTY_TRACKERS,
        enabled: !!token,
    })

    const resetFilters = () => setFilters(DefaultTrackersFilters)

    return {
        ...data,
        url,
        refetch,
        filters,
        isLoading: data.trackers_count === 0 ? isFetching : isLoading,
        setFilters,
        resetFilters,
    }
}
