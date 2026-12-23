/** FunMath rules: rounds, the random board, safe evaluation of the equations and the computer's move. */
import type { BoardMap } from "./fun-math-board";

// ── types ──────────────────────────────────────────────────────────────────────

export type MathOperator = "+" | "-" | "*" | "/" | "%";

export interface RoundData {
    nums: number[];
    ops: MathOperator[];
}

export type GameStatus = "playing" | "won" | "lost";
export type Turn = "user" | "comp";
export type LastToken = "num" | "op" | "";
export type LogType = "user" | "comp" | "event" | "win" | "error" | "info";
export type Winner = "user" | "comp";

export interface LogEntry {
    msg: string;
    type: LogType;
    id: number;
}

export interface SpecialResult {
    pos: number;
    msg: string | null;
    win: Winner | null;
}

export interface LandingResult {
    win: Winner | null;
    msg: string | null;
}

export interface ComputerMoveResult {
    expr: string;
    result: number | null;
}

// ── helpers ────────────────────────────────────────────────────────────────────

export function evaluateSafe(expr: string): number | null {
    try {
        // allow only digits, spaces, operators
        if (!/^[\d\s+\-*/%().]+$/.test(expr)) return null;
        // eslint-disable-next-line no-new-func
        const result = Function('"use strict"; return (' + expr + ')')() as unknown;
        if (typeof result !== "number" || !isFinite(result)) return null;
        return Math.round(result);
    } catch {
        return null;
    }
}

export function generateRound(roundIndex: number): RoundData {
    const sets: RoundData[] = [
        { nums: [1, 2, 3, 5, 7], ops: ["/", "*"] },
        { nums: [1, 3, 5, 7, 9], ops: ["+", "%"] },
        { nums: [2, 4, 6, 8], ops: ["-", "*"] },
        { nums: [0, 1, 2, 3, 4], ops: ["+", "-"] },
        { nums: [5, 6, 7, 8, 9], ops: ["*", "/"] },
        { nums: [1, 4, 6, 9], ops: ["+", "-", "*"] },
        { nums: [2, 3, 5, 7], ops: ["/", "+", "%"] },
        { nums: [0, 2, 4, 8], ops: ["-", "*", "+"] },
    ];
    return sets[roundIndex % sets.length];
}

export function shuffle<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

export type Level = "easy" | "normal" | "hard";
export const LEVELS: Level[] = ["easy", "normal", "hard"];
export const DEFAULT_LEVEL: Level = "normal";
export const isLevel = (value: unknown): value is Level => LEVELS.includes(value as Level);

/** How many holes and ladders a board of each level gets (both inclusive): harder = more holes, fewer ladders. */
export const LEVEL_RULES: Record<Level, { holes: [number, number]; ladders: [number, number] }> = {
    easy: { holes: [3, 6], ladders: [3, 5] },
    normal: { holes: [7, 11], ladders: [2, 3] },
    hard: { holes: [12, 18], ladders: [1, 2] },
};

const between = ([min, max]: [number, number]): number => min + Math.floor(Math.random() * (max - min + 1));

export function generateBoard(level: Level = DEFAULT_LEVEL): BoardMap {
    const holeCount = between(LEVEL_RULES[level].holes);
    const ladderCount = between(LEVEL_RULES[level].ladders);
    const forbidden = new Set<number>([1, 100]);
    const special: BoardMap = {};

    const pick = (n: number): number[] => {
        const pool: number[] = [];
        for (let i = 2; i <= 99; i++) if (!special[i] && !forbidden.has(i)) pool.push(i);
        return shuffle(pool).slice(0, n);
    };

    pick(holeCount).forEach((b) => { special[b] = "hole"; });

    const ladderPool: number[] = [];
    for (let i = 2; i <= 99; i++) if (!special[i]) ladderPool.push(i);
    shuffle(ladderPool).slice(0, ladderCount).forEach((b) => { special[b] = "ladder"; });

    return special;
}

export function computerMove(availableNums: number[], availableOps: MathOperator[]): ComputerMoveResult {
    const nums = shuffle([...availableNums]);
    const ops = shuffle([...availableOps]);
    // build: n op n op n ...
    let expr = String(nums[0]);
    for (let i = 0; i < ops.length; i++) {
        expr += ` ${ops[i]} ${nums[i + 1] !== undefined ? nums[i + 1] : nums[i]}`;
    }
    // append any remaining nums with +
    const usedNumSet = new Set<number>();
    usedNumSet.add(nums[0]);
    ops.forEach((_, i) => { if (nums[i + 1] !== undefined) usedNumSet.add(nums[i + 1]); });
    nums.forEach((n) => { if (!usedNumSet.has(n)) { expr += ` + ${n}`; usedNumSet.add(n); } });
    return { expr, result: evaluateSafe(expr) };
}
