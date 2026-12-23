import type { BackendAuthorT } from "@/shared/api/backend"
import type { Owner, Piece, PlayMode } from "./3x-game"

/** The modes of the game page: the two local ones and the online game with another user. */
export type GameModeT = PlayMode | "online"

/** backend/game3x `Match.Status`. */
export type MatchStatusT = "invited" | "active" | "finished" | "declined" | "cancelled" | "expired"

/** A match as the API sends it (GET /game3x/matches/<id>, and the `match` of the `game3x.updated` event). */
export type MatchT = {
    id: number
    status: MatchStatusT
    /** Black moves first; the one who invited plays black (a rematch swaps the colors). */
    black: BackendAuthorT
    blue: BackendAuthorT
    inviter_id: number
    pieces: Piece[]
    turn: Owner
    /** "" while nobody has won. */
    winner: Owner | ""
    end_reason: "" | "line" | "resigned"
    winning_line: number[] | null
    /** Sent with the next move: a move made on an old board is refused (409). */
    move_count: number
    last_move: { piece_id: number; from: number; to: number } | null
    created_at: string
    started_at: string | null
    finished_at: string | null
    updated_at: string
    /** While the match is open: when it expires if nobody answers / moves (ask for it again then). */
    expires_at: string | null
}

export type MatchesPageT = { items: MatchT[]; count: number }

export type RecordT = { played: number; wins: number; losses: number }

/** GET /game3x/stats: the wins and losses, in total and against each opponent (most played first). */
export type StatsT = RecordT & { opponents: (RecordT & { opponent: BackendAuthorT })[] }
