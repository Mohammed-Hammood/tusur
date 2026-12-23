// Pure game logic for the snake game: no React, no randomness of its own
// (random numbers are passed in), so it is deterministic and easy to test.

export const BOARD_SIZE = 10;
export const CELL_COUNT = BOARD_SIZE * BOARD_SIZE;
export const INITIAL_HEAD = 45;

export type Direction = "up" | "down" | "left" | "right";
export type GameMode = "play" | "training";
export type Level = "easy" | "middle" | "hard";
export type BoardSizeName = "small" | "normal" | "large";
export type GameStatus = "playing" | "won" | "lost";

/** time between two automatic moves, in play mode */
export const LEVEL_DELAY_MS: Record<Level, number> = {
    easy: 900,
    middle: 500,
    hard: 100,
};

const OPPOSITE: Record<Direction, Direction> = {
    up: "down",
    down: "up",
    left: "right",
    right: "left",
};

export interface GameState {
    /** cell indexes, head first */
    snake: number[];
    /** direction of the last real move (null until the snake starts moving) */
    moved: Direction | null;
    /** direction requested by the player, applied on the next tick */
    queued: Direction | null;
    /** null when the board is full */
    food: number | null;
    score: number;
    status: GameStatus;
}

export type GameAction =
    | { type: "turn"; direction: Direction; random: number } // play mode: change direction
    | { type: "move"; direction: Direction; random: number } // training mode: one step
    | { type: "tick"; random: number }                       // play mode: timer step
    | { type: "reset"; random: number };

/** Next head position. The board wraps around at every edge. */
export function nextHead(head: number, direction: Direction): number {
    const row = Math.floor(head / BOARD_SIZE);
    const col = head % BOARD_SIZE;
    switch (direction) {
        case "up":
            return ((row - 1 + BOARD_SIZE) % BOARD_SIZE) * BOARD_SIZE + col;
        case "down":
            return ((row + 1) % BOARD_SIZE) * BOARD_SIZE + col;
        case "left":
            return row * BOARD_SIZE + ((col - 1 + BOARD_SIZE) % BOARD_SIZE);
        case "right":
            return row * BOARD_SIZE + ((col + 1) % BOARD_SIZE);
    }
}

/** Picks a random empty cell (`random` is in [0, 1)), or null when the board is full. */
export function pickFoodCell(snake: number[], random: number): number | null {
    const occupied = new Set(snake);
    const empty: number[] = [];
    for (let i = 0; i < CELL_COUNT; i++) {
        if (!occupied.has(i)) empty.push(i);
    }
    if (empty.length === 0) return null;
    return empty[Math.min(empty.length - 1, Math.floor(random * empty.length))];
}

export function createInitialState(random: number): GameState {
    const snake = [INITIAL_HEAD];
    return {
        snake,
        moved: null,
        queued: null,
        food: pickFoodCell(snake, random),
        score: 0,
        status: "playing",
    };
}

/** A snake longer than one cell cannot turn back onto its own neck. */
function isReversal(state: GameState, direction: Direction): boolean {
    return state.snake.length > 1 && state.moved !== null && OPPOSITE[state.moved] === direction;
}

function step(state: GameState, direction: Direction, random: number): GameState {
    const head = nextHead(state.snake[0], direction);
    const ate = head === state.food;
    // the tail leaves its cell unless the snake grows, so the head may enter it
    const body = ate ? state.snake : state.snake.slice(0, -1);

    if (body.includes(head)) {
        return { ...state, moved: direction, queued: null, status: "lost" };
    }

    const snake = [head, ...body];
    if (!ate) return { ...state, snake, moved: direction, queued: null };

    const food = pickFoodCell(snake, random);
    return {
        ...state,
        snake,
        moved: direction,
        queued: null,
        score: state.score + 1,
        food,
        status: food === null ? "won" : "playing",
    };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
    switch (action.type) {
        case "reset":
            return createInitialState(action.random);

        case "turn": {
            if (state.status !== "playing" || isReversal(state, action.direction)) return state;
            // the first key press starts the snake immediately
            if (state.moved === null) return step(state, action.direction, action.random);
            return state.queued === action.direction ? state : { ...state, queued: action.direction };
        }

        case "move": {
            if (state.status !== "playing" || isReversal(state, action.direction)) return state;
            return step(state, action.direction, action.random);
        }

        case "tick": {
            const direction = state.queued ?? state.moved;
            if (state.status !== "playing" || direction === null) return state;
            return step(state, direction, action.random);
        }
    }
}
