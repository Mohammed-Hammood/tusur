import { createPersistedStore, repairPositiveNumbers } from "@/shared/lib/persisted-store"

/** What is saved on this device (under `wot:snake`): the best score per level ("easy", "training"...). */
type SnakeStorageT = { best: Record<string, number> }

type SnakeStore = SnakeStorageT & {
    /** The record set by the last finished game (null: it did not beat the record). Not saved. */
    lastRecord: { key: string; score: number } | null
    /** Saves the score of a finished game when it beats the record of `key`. */
    submit: (key: string, score: number) => void
}

export const useSnakeStore = createPersistedStore<SnakeStore, SnakeStorageT>(
    (set, get) => ({
        best: {},
        lastRecord: null,
        submit: (key, score) => {
            const { best, lastRecord } = get()
            // the same finished game again (paused, then over): keep its result
            if (lastRecord?.key === key && lastRecord.score === score) return
            const beaten = score > (best[key] ?? 0)
            set(beaten ? { best: { ...best, [key]: score }, lastRecord: { key, score } } : { lastRecord: null })
        },
    }),
    {
        name: "snake",
        version: 1,
        save: ({ best }) => ({ best }),
        repair: (saved) => ({ best: repairPositiveNumbers((saved as Partial<SnakeStorageT> | null)?.best) }),
    },
)
