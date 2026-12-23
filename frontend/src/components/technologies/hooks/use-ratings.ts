"use client"
import { useEffect, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { savedId } from "@/components/shared/visitors/visitors-actions"
import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import { ratingsById, type RatingSummary, type TechnologyRating } from "../lib/ratings"

const FIVE_MINUTES = 5 * 60 * 1000
const ALL_KEY = ["technology-ratings"] as const

/** The averages of every rated technology, by id (one request for the whole catalogue). */
export function useAllRatings() {
    return useQuery({
        queryKey: ALL_KEY,
        queryFn: ({ signal }) => request<{ items: RatingSummary[] }>(Endpoints.technologyRatings, { signal }),
        select: (data) => ratingsById(data.items),
        staleTime: FIVE_MINUTES,
        refetchOnWindowFocus: false,
    })
}

/** This browser's anonymous visitor id; it is read after mounting because it lives in localStorage. */
function useVisitorId(): string | null | undefined {
    const [id, setId] = useState<string | null | undefined>(undefined)
    useEffect(() => {
        // localStorage exists only in the browser: read it once the page is mounted
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setId(savedId())
    }, [])
    return id
}

/** One technology's average, vote count and this visitor's own rating, with actions to rate and to remove it. */
export function useTechnologyRating(technologyId: string) {
    const visitor = useVisitorId()
    const client = useQueryClient()
    const key = ["technology-rating", technologyId, visitor]

    const query = useQuery({
        queryKey: key,
        queryFn: ({ signal }) => request<TechnologyRating>(Endpoints.technologyRating(technologyId, visitor), { signal }),
        enabled: visitor !== undefined,
        staleTime: FIVE_MINUTES,
        refetchOnWindowFocus: false,
    })

    const onSuccess = (data: TechnologyRating) => {
        client.setQueryData(key, data)
        void client.invalidateQueries({ queryKey: ALL_KEY })
    }

    const rate = useMutation({
        mutationFn: (rating: number) =>
            request<TechnologyRating>(Endpoints.technologyRating(technologyId), { method: "PUT", body: { visitor, rating } }),
        onSuccess,
    })
    const remove = useMutation({
        mutationFn: () => request<TechnologyRating>(Endpoints.technologyRating(technologyId), { method: "DELETE", body: { visitor } }),
        onSuccess,
    })

    return { query, rate, remove, visitor }
}
