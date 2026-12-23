"use client"
import { useQuery } from "@tanstack/react-query"
import type { NewsSourceStatusT } from "@/shared/types/news"
import { fetchNewsFeedStatuses, NEWS_STATUS_URL } from "./news-feeds-api"

/** The status of every news feed, by feed id (empty while it loads or when it cannot be read). */
export function useNewsFeedStatuses(): { statuses: Record<string, NewsSourceStatusT>; isLoading: boolean } {
    const query = useQuery({ queryKey: [NEWS_STATUS_URL], queryFn: fetchNewsFeedStatuses, staleTime: 60_000 })
    const statuses = Object.fromEntries((query.data ?? []).map((status) => [status.id, status]))
    return { statuses, isLoading: query.isLoading }
}
