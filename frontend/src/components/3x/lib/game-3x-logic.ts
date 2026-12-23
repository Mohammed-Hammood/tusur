import type { Move, Owner, Piece } from "@/components/3x/types";

/** Rows and columns only (diagonals do not count). */
export const LINES: readonly (readonly number[])[] = [
    [1, 2, 3], [4, 5, 6], [7, 8, 9],
    [1, 4, 7], [2, 5, 8], [3, 6, 9],
];

export const CELLS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export const opponentOf = (owner: Owner): Owner => (owner === "black" ? "blue" : "black");

/** Blue starts on the top row, black on the bottom row; every piece is locked. */
export function createPieces(): Piece[] {
    return Array.from({ length: 6 }, (_, i) => ({
        id: i + 1,
        owner: i < 3 ? "blue" : "black",
        position: i < 3 ? i + 1 : i + 4,
        moved: false,
    }));
}

export const pieceAt = (pieces: Piece[], cell: number): Piece | undefined =>
    pieces.find((p) => p.position === cell);

export const emptyCells = (pieces: Piece[]): number[] =>
    CELLS.filter((cell) => !pieceAt(pieces, cell));

export function movePiece(pieces: Piece[], move: Move): Piece[] {
    return pieces.map((p) => (p.id === move.pieceId ? { ...p, position: move.to, moved: true } : p));
}

/**
 * The line a player has won with, or null.
 * All three pieces must be in one row/column AND none of them may still be locked.
 */
export function getWinningLine(pieces: Piece[], owner: Owner): number[] | null {
    const own = pieces.filter((p) => p.owner === owner);
    if (own.length === 0 || own.some((p) => !p.moved)) return null;
    const positions = own.map((p) => p.position);
    const line = LINES.find((l) => l.every((cell) => positions.includes(cell)));
    return line ? [...line] : null;
}

export const isWinner = (pieces: Piece[], owner: Owner): boolean => getWinningLine(pieces, owner) !== null;

export function legalMoves(pieces: Piece[], owner: Owner): Move[] {
    const empties = emptyCells(pieces);
    return pieces
        .filter((p) => p.owner === owner)
        .flatMap((p) => empties.map((to) => ({ pieceId: p.id, to })));
}

/** How close a player is to winning: lines holding two of their moved pieces with a free/own third cell. */
function potential(pieces: Piece[], owner: Owner): number {
    const own = pieces.filter((p) => p.owner === owner);
    const movedCount = own.filter((p) => p.moved).length;
    let score = movedCount;
    for (const line of LINES) {
        const inLine = own.filter((p) => line.includes(p.position));
        const blocked = line.some((cell) => {
            const p = pieceAt(pieces, cell);
            return p && p.owner !== owner;
        });
        if (!blocked) score += inLine.length * inLine.length;
    }
    return score;
}

/**
 * Computer move:
 *  1. win immediately if possible;
 *  2. otherwise avoid any move that lets the opponent win on their next turn;
 *  3. among the rest prefer the position with the best potential (random tie-break).
 */
export function chooseComputerMove(pieces: Piece[], owner: Owner, random: () => number = Math.random): Move | null {
    const moves = legalMoves(pieces, owner);
    if (moves.length === 0) return null;
    const opponent = opponentOf(owner);

    const winning = moves.filter((m) => isWinner(movePiece(pieces, m), owner));
    if (winning.length) return winning[Math.floor(random() * winning.length)];

    const safe = moves.filter((m) => {
        const after = movePiece(pieces, m);
        return !legalMoves(after, opponent).some((reply) => isWinner(movePiece(after, reply), opponent));
    });
    const pool = safe.length ? safe : moves;

    const scored = pool.map((m) => {
        const after = movePiece(pieces, m);
        return { m, score: potential(after, owner) - potential(after, opponent) + random() * 0.5 };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored[0].m;
}
