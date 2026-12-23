/** Black = circles (bottom row, moves first). Blue = squares (top row). */
export type Owner = "black" | "blue"

export type PlayMode = "one-player" | "two-players"

export interface Piece {
    id: number
    owner: Owner
    /** Board cell, 1-9 (left-to-right, top-to-bottom). */
    position: number
    /** A piece that has not moved yet is "locked" and cannot count towards a win. */
    moved: boolean
}

export interface Move {
    pieceId: number
    to: number
}

export type Scores = Record<Owner, number>
