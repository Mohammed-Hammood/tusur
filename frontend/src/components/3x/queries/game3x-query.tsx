"use client"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/components/shared/hooks"
import { ApiError } from "@/shared/api/request"
import { fetchMatch, fetchOpenMatches, fetchStats } from "./game3x-api"

export const OPEN_MATCHES_KEY = ["game3x", "matches", "open"] as const
export const STATS_KEY = ["game3x", "stats"] as const
export const matchKey = (matchId: number) => ["game3x", "match", matchId] as const

/** The invitations and games of the logged in user. */
export const useOpenMatches = () => {
    const { token, isAuthenticated } = useAuth()
    return useQuery({
        queryKey: OPEN_MATCHES_KEY,
        queryFn: ({ signal }) => fetchOpenMatches({ token, signal }),
        enabled: !!token && isAuthenticated,
    })
}

/** One match. It is kept up to date by `useMatchesSync` (the websocket), not by polling. */
export const useMatch = (matchId: number | null) => {
    const { token, isAuthenticated } = useAuth()
    return useQuery({
        queryKey: matchKey(matchId ?? 0),
        queryFn: ({ signal }) => fetchMatch(matchId!, token, signal),
        enabled: matchId !== null && !!token && isAuthenticated,
        // a match that is not there (or not yours) will not appear by asking again
        retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 2,
    })
}

/** Wins and losses of the logged in user (the score against an opponent is in `opponents`). */
export const useStats = () => {
    const { token, isAuthenticated } = useAuth()
    return useQuery({
        queryKey: STATS_KEY,
        queryFn: ({ signal }) => fetchStats(token, signal),
        enabled: !!token && isAuthenticated,
    })
}
