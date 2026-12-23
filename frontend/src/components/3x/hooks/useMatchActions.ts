"use client"
import { useQueryClient, useMutation } from "@tanstack/react-query"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { answerMatch, inviteToPlay, moveInMatch } from "../actions"
import { OPEN_MATCHES_KEY, STATS_KEY, matchKey } from "../queries"
import { movePiece, opponentOf } from "../lib"
import type { MatchT } from "../types"
import { isNewer } from "./useMatchesSync"

type MoveVarsT = { matchId: number; pieceId: number; to: number; moveCount: number }

/** What changes a match: invite, accept / decline / resign / rematch, and the moves (shown at once, undone when refused). */
export function useMatchActions() {
    const { token } = useAuth()
    const queryClient = useQueryClient()
    const handleError = useApiErrorHandler()

    /** The answer of the API is the newest state of the match (the websocket brings the same to the other player). */
    const keep = (match: MatchT): void => {
        const key = matchKey(match.id)
        if (isNewer(match, queryClient.getQueryData<MatchT>(key))) queryClient.setQueryData(key, match)
        void queryClient.invalidateQueries({ queryKey: OPEN_MATCHES_KEY })
        if (match.status === "finished") void queryClient.invalidateQueries({ queryKey: STATS_KEY })
    }

    const invite = useMutation({
        mutationFn: (handle: string) => inviteToPlay(handle, token),
        onSuccess: keep,
        onError: handleError,
    })

    const answer = useMutation({
        mutationFn: ({ matchId, action }: { matchId: number; action: "accept" | "decline" | "resign" | "rematch" }) =>
            answerMatch(matchId, action, token),
        onSuccess: keep,
        onError: handleError,
    })

    const move = useMutation({
        mutationFn: ({ matchId, pieceId, to, moveCount }: MoveVarsT) => moveInMatch(matchId, { pieceId, to, moveCount }, token),
        // the piece moves at once (and the board is locked until the server answers): waiting for the answer feels slow
        onMutate: async ({ matchId, pieceId, to }) => {
            const key = matchKey(matchId)
            await queryClient.cancelQueries({ queryKey: key })
            const previous = queryClient.getQueryData<MatchT>(key)
            if (previous) {
                queryClient.setQueryData<MatchT>(key, {
                    ...previous,
                    pieces: movePiece(previous.pieces, { pieceId, to }),
                    turn: opponentOf(previous.turn),
                    move_count: previous.move_count + 1,
                })
            }
            return { previous }
        },
        onSuccess: keep,
        onError: (error, { matchId }, context) => {
            // refused (not your turn, the board changed...): back to the real board, then the reason
            if (context?.previous) queryClient.setQueryData(matchKey(matchId), context.previous)
            void queryClient.invalidateQueries({ queryKey: matchKey(matchId) })
            handleError(error)
        },
    })

    return { invite, answer, move }
}
