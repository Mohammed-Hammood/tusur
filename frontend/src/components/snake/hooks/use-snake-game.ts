'use client';
import { useCallback, useEffect, useReducer } from "react";
import {
    LEVEL_DELAY_MS,
    createInitialState,
    gameReducer,
    type Direction,
    type GameMode,
    type Level,
} from "../lib/snake-logic";

const KEY_TO_DIRECTION: Record<string, Direction> = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    s: "down",
    a: "left",
    d: "right",
};

interface Options {
    mode: GameMode;
    level: Level;
    /** stops the snake (settings open, manual pause, hidden tab...) */
    paused: boolean;
}

export function useSnakeGame({ mode, level, paused }: Options) {
    const [state, dispatch] = useReducer(gameReducer, undefined, () => createInitialState(Math.random()));
    const started = state.moved !== null;

    // play mode: one timer for the whole game, not one per render
    useEffect(() => {
        if (mode !== "play" || paused || !started || state.status !== "playing") return;
        const id = window.setInterval(
            () => dispatch({ type: "tick", random: Math.random() }),
            LEVEL_DELAY_MS[level]
        );
        return () => window.clearInterval(id);
    }, [mode, level, paused, started, state.status]);

    const steer = useCallback(
        (direction: Direction) => {
            if (paused) return;
            dispatch({ type: mode === "play" ? "turn" : "move", direction, random: Math.random() });
        },
        [mode, paused]
    );

    const reset = useCallback(() => dispatch({ type: "reset", random: Math.random() }), []);

    // keyboard: arrows / WASD. While paused the keys are left alone (dialogs use them too).
    useEffect(() => {
        if (paused) return;
        const onKeyDown = (e: KeyboardEvent) => {
            const direction = KEY_TO_DIRECTION[e.key.length === 1 ? e.key.toLowerCase() : e.key];
            if (!direction || e.ctrlKey || e.metaKey || e.altKey) return;
            e.preventDefault(); // the arrow keys must not scroll the page
            steer(direction);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [steer, paused]);

    return { ...state, started, steer, reset };
}
