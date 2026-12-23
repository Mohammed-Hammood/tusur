/**
 * Number grid ("Schulte table"): find the numbers of a shuffled grid in order, as fast as possible.
 * - "classic": 1 → N (N = size × size);
 * - "two_way": two series in turn, series A counting up and series B counting down
 *   (A1, B-last, A2, B-last-1, ...), which trains switching attention.
 */

export const SIZES = [3, 4, 5, 6, 7] as const;
export type GridSize = (typeof SIZES)[number];
export const DEFAULT_SIZE: GridSize = 5;
export const isGridSize = (value: unknown): value is GridSize => SIZES.includes(value as GridSize);

export const MODES = ["classic", "two_way"] as const;
export type GridMode = (typeof MODES)[number];
export const DEFAULT_MODE: GridMode = "classic";
export const isGridMode = (value: unknown): value is GridMode => MODES.includes(value as GridMode);

/** Added to the time for every wrong tap. */
export const MISTAKE_PENALTY_MS = 1000;

export type Series = "a" | "b";

export interface Cell {
    /** Position-independent id (stays the same when the grid is shuffled). */
    id: number;
    value: number;
    series: Series;
}

/** Key of the saved best time of a level, e.g. "5-classic". */
export const bestKey = (size: GridSize, mode: GridMode): string => `${size}-${mode}`;

function shuffle<T>(items: T[]): T[] {
    const a = [...items];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

/** The cells in the order they must be found (`order[0]` first). */
export function buildOrder(size: GridSize, mode: GridMode): Cell[] {
    const total = size * size;
    if (mode === "classic") {
        return Array.from({ length: total }, (_, i) => ({ id: i, value: i + 1, series: "a" as const }));
    }
    const countA = Math.ceil(total / 2);
    const countB = total - countA;
    const order: Cell[] = [];
    for (let i = 0; i < countA; i++) {
        order.push({ id: order.length, value: i + 1, series: "a" });
        if (i < countB) order.push({ id: order.length, value: countB - i, series: "b" });
    }
    return order;
}

/** A new game: the sequence to find and the shuffled grid. */
export function newGame(size: GridSize, mode: GridMode): { order: Cell[]; grid: Cell[] } {
    const order = buildOrder(size, mode);
    return { order, grid: shuffle(order) };
}

