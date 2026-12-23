"use client"
import { useQuery } from "@tanstack/react-query"
import type { NewsLanguageT } from "../types"
import { fetchNews, newsQueryKey } from "./news-api"

/** The news of the page are fresh for 5 minutes: the ones the layout sent are not asked for again at once. */
const STALE_TIME_MS = 5 * 60_000

/** The news of one language; `enabled` waits for the saved language to be read. */
export function useNewsQuery(language: NewsLanguageT, enabled: boolean) {
    return useQuery({
        queryKey: newsQueryKey(language),
        queryFn: fetchNews,
        enabled,
        staleTime: STALE_TIME_MS,
    })
}
