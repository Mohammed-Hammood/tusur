import { request, type AuthQueryCtx } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import type { MatchesPageT, MatchT, StatsT } from "../types"

/** The invitations (sent and received) and the games being played. */
export const fetchOpenMatches = ({ token, signal }: Pick<AuthQueryCtx, "token" | "signal">) =>
    request<MatchesPageT>(Endpoints.game3xMatches({ status: "open", limit: 50 }), { token, signal })

/** One match of the logged in user. A match that is no longer open and has expired is told so by the server. */
export const fetchMatch = (matchId: number, token: string | null, signal?: AbortSignal) =>
    request<MatchT>(Endpoints.game3xMatch(matchId), { token, signal })

export const fetchStats = (token: string | null, signal?: AbortSignal) =>
    request<StatsT>(Endpoints.game3xStats, { token, signal })
