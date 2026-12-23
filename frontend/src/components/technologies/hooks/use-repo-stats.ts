"use client"
import { useQueries } from "@tanstack/react-query"
import { fetchRepoStats, RateLimitError, type StatsSource } from "../lib/repo-stats"

const TEN_MINUTES = 10 * 60 * 1000

/**
 * The live numbers of each repository and package, fetched in the browser from their hosts' public APIs.
 * They are kept for ten minutes (GitHub allows 60 anonymous requests an hour), and a refused request is not repeated.
 */
export function useRepoStats(sources: readonly StatsSource[]) {
    return useQueries({
        queries: sources.map((source) => ({
            queryKey: ["technology-repo-stats", source.api],
            queryFn: ({ signal }: { signal: AbortSignal }) => fetchRepoStats(source, signal),
            staleTime: TEN_MINUTES,
            gcTime: TEN_MINUTES,
            refetchOnWindowFocus: false,
            retry: (count: number, error: Error) => !(error instanceof RateLimitError) && count < 1,
        })),
    })
}
