"use client"
import { useCallback } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useRealtimeEvent, type RealtimeEventT } from "@/shared/realtime"
import { OPEN_MATCHES_KEY, STATS_KEY, matchKey } from "../queries"
import type { MatchT } from "../types"

/**
 * Is `incoming` at least as new as what the cache holds? (events and answers can arrive in any order)
 * More moves win; with the same number of moves (an answer, a resignation) the later change wins.
 */
export const isNewer = (incoming: MatchT, cached: MatchT | undefined): boolean => {
    if (!cached) return true
    if (incoming.move_count !== cached.move_count) return incoming.move_count > cached.move_count
    return Date.parse(incoming.updated_at) >= Date.parse(cached.updated_at)
}

/**
 * Keeps the matches in the cache up to date from the websocket: `game3x.updated` carries the whole match
 * (both players get it after every change, in every tab). After a reconnection what was missed is reloaded.
 * Mount it on the game page: invitations reach the other pages as notifications.
 */
export function useMatchesSync(): void {
    const queryClient = useQueryClient()

    const onEvent = useCallback((event: RealtimeEventT) => {
        if (event.event === "socket.reconnected") {
            void queryClient.invalidateQueries({ queryKey: ["game3x"] })
            return
        }
        if (event.event !== "game3x.updated") return
        const match = (event.payload as { match?: MatchT }).match
        if (!match) return

        const key = matchKey(match.id)
        if (isNewer(match, queryClient.getQueryData<MatchT>(key))) queryClient.setQueryData(key, match)
        // the lists (open games) and the record change with the match
        void queryClient.invalidateQueries({ queryKey: OPEN_MATCHES_KEY })
        if (match.status === "finished") void queryClient.invalidateQueries({ queryKey: STATS_KEY })
    }, [queryClient])

    useRealtimeEvent(onEvent)
}
