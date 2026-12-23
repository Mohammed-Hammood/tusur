"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { loadSavedData } from "@/shared/lib/persisted-store";
import { useNumberGridStore } from "../store";
import {
    bestKey,
    DEFAULT_MODE,
    DEFAULT_SIZE,
    isGridMode,
    isGridSize,
    MISTAKE_PENALTY_MS,
    newGame,
    type Cell,
    type GridMode,
    type GridSize,
} from "../lib/number-grid-logic";

export type GridStatus = "idle" | "playing" | "done";

/** How long a wrong cell stays red (ms). */
const MISS_FLASH_MS = 350;
/** How often the running time is refreshed (ms). */
const TICK_MS = 100;

/**
 * State of a number grid game.
 * - size and mode are saved on this device (`useNumberGridStore`, read after mount so the server and the client
 *   draw the same page first); best times are saved per level;
 * - the grid stays hidden until Start, so it can't be studied before the timer runs;
 * - a wrong tap adds MISTAKE_PENALTY_MS to the time.
 */
export function useNumberGrid() {
    const [size, setSizeState] = useState<GridSize>(DEFAULT_SIZE);
    const [mode, setModeState] = useState<GridMode>(DEFAULT_MODE);
    const [best, setBest] = useState<Record<string, number>>({});
    const [game, setGame] = useState<{ order: Cell[]; grid: Cell[] }>(() => ({ order: [], grid: [] }));
    const [status, setStatus] = useState<GridStatus>("idle");
    const [found, setFound] = useState<number>(0);
    const [mistakes, setMistakes] = useState<number>(0);
    const [startedAt, setStartedAt] = useState<number>(0);
    const [now, setNow] = useState<number>(0);
    const [finalMs, setFinalMs] = useState<number>(0);
    const [newBest, setNewBest] = useState<boolean>(false);
    const [missId, setMissId] = useState<number | null>(null);
    const [resultOpen, setResultOpen] = useState<boolean>(false);
    const missTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => {
        // The saved settings live on the device: read them after hydration.
        void loadSavedData(useNumberGridStore).then(() => {
            const saved = useNumberGridStore.getState();
            if (isGridSize(saved.size)) setSizeState(saved.size);
            if (isGridMode(saved.mode)) setModeState(saved.mode);
            setBest(saved.best);
        });
    }, []);

    // The running time, while a game is on.
    useEffect(() => {
        if (status !== "playing") return;
        const id = setInterval(() => setNow(Date.now()), TICK_MS);
        return () => clearInterval(id);
    }, [status]);

    useEffect(() => () => clearTimeout(missTimer.current), []);

    const elapsedMs = status === "playing"
        ? Math.max(0, now - startedAt) + mistakes * MISTAKE_PENALTY_MS
        : status === "done" ? finalMs : 0;
    const total = size * size;
    const target: Cell | undefined = status === "playing" ? game.order[found] : undefined;

    /** Back to the start screen with a new grid (hidden until Start). */
    const reset = useCallback(() => {
        clearTimeout(missTimer.current);
        setGame({ order: [], grid: [] });
        setStatus("idle");
        setFound(0);
        setMistakes(0);
        setMissId(null);
        setNewBest(false);
        setResultOpen(false);
        setFinalMs(0);
    }, []);

    const start = useCallback(() => {
        const startTime = Date.now();
        setGame(newGame(size, mode));
        setFound(0);
        setMistakes(0);
        setMissId(null);
        setNewBest(false);
        setResultOpen(false);
        setStartedAt(startTime);
        setNow(startTime);
        setStatus("playing");
    }, [size, mode]);

    const tap = useCallback((cell: Cell) => {
        if (status !== "playing") return;
        const expected = game.order[found];
        if (!expected) return;

        if (cell.id !== expected.id) {
            // a number already found is not a mistake, just nothing
            if (game.order.findIndex(item => item.id === cell.id) < found) return;
            setMistakes(m => m + 1);
            setMissId(cell.id);
            clearTimeout(missTimer.current);
            missTimer.current = setTimeout(() => setMissId(null), MISS_FLASH_MS);
            return;
        }

        const next = found + 1;
        setFound(next);
        if (next === game.order.length) {
            const ms = Date.now() - startedAt + mistakes * MISTAKE_PENALTY_MS;
            const key = bestKey(size, mode);
            const previous = best[key];
            setFinalMs(ms);
            setStatus("done");
            setNewBest(previous === undefined || ms < previous);
            setBest(useNumberGridStore.getState().recordTime(key, ms));
            setResultOpen(true);
        }
    }, [status, game, found, startedAt, mistakes, size, mode, best]);

    const changeSize = useCallback((next: GridSize) => {
        if (next === size) return;
        setSizeState(next);
        useNumberGridStore.getState().setSettings({ size: next, mode });
        reset();
    }, [size, mode, reset]);

    const changeMode = useCallback((next: GridMode) => {
        if (next === mode) return;
        setModeState(next);
        useNumberGridStore.getState().setSettings({ size, mode: next });
        reset();
    }, [size, mode, reset]);

    /** Whether a cell was already found (it is dimmed). */
    const isFound = useCallback(
        (cell: Cell) => game.order.findIndex(item => item.id === cell.id) < found,
        [game.order, found],
    );

    return {
        size, mode, best, grid: game.grid, status, found, total, mistakes, elapsedMs, target, newBest, missId,
        resultOpen, setResultOpen, start, reset, tap, isFound, changeSize, changeMode,
    };
}

export type NumberGridT = ReturnType<typeof useNumberGrid>;
