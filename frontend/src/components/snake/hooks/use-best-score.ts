'use client';
import { useCallback, useEffect } from "react";
import { loadSavedData } from "@/shared/lib/persisted-store";
import { useSnakeStore } from "../store";

/**
 * Best score of one `key` (e.g. the level) and the way to submit a finished game.
 * The scores are saved on the device (see `useSnakeStore`); the server and the first render show 0.
 */
export function useBestScore(key: string) {
    useEffect(() => { void loadSavedData(useSnakeStore); }, []);
    const best = useSnakeStore((state) => state.best[key] ?? 0);
    const record = useSnakeStore((state) => (state.lastRecord?.key === key ? state.lastRecord.score : null));
    const submitScore = useSnakeStore((state) => state.submit);

    /** Saves the score if it beats the record. */
    const submit = useCallback((score: number): void => submitScore(key, score), [key, submitScore]);

    return { best, submit, record };
}
