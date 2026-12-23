import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import type { MatchT } from "../types"

/** Invites a user (by handle) to play: they get a notification. Answers the open match when the two already have one. */
export const inviteToPlay = (handle: string, token: string | null) =>
    request<MatchT>(Endpoints.game3xMatches(), { method: "POST", body: { handle }, token })

/** accept / decline an invitation (the inviter: cancel it), resign a game, or ask the other player for a rematch. */
export const answerMatch = (matchId: number, action: "accept" | "decline" | "resign" | "rematch", token: string | null) =>
    request<MatchT>(Endpoints.game3xMatchAction(matchId, action), { method: "POST", token })

/** Moves one of your pieces. `moveCount` is the `move_count` of the board the move was made on. */
export const moveInMatch = (matchId: number, move: { pieceId: number; to: number; moveCount: number }, token: string | null) =>
    request<MatchT>(Endpoints.game3xMatchAction(matchId, "move"), {
        method: "POST",
        body: { piece_id: move.pieceId, to: move.to, move_count: move.moveCount },
        token,
    })
