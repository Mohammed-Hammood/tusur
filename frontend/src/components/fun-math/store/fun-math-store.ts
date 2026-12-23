import { createPersistedStore } from "@/shared/lib/persisted-store"

export type FunMathRecordT = Record<string, { won: number; lost: number }>

/** What is saved on this device (under `wot:fun-math`): the chosen level and the wins / losses per level ("easy", "normal", "hard"). */
type FunMathStorageT = { level: string | null; record: FunMathRecordT }

type FunMathStore = FunMathStorageT & {
    setLevel: (level: string) => void
    /** Counts a finished game of `level` and returns the updated record. */
    addResult: (level: string, won: boolean) => FunMathRecordT
}

const count = (value: unknown): number => (typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : 0)

export const useFunMathStore = createPersistedStore<FunMathStore, FunMathStorageT>(
    (set, get) => ({
        level: null,
        record: {},
        setLevel: (level) => set({ level }),
        addResult: (level, won) => {
            const { record } = get()
            const current = record[level] ?? { won: 0, lost: 0 }
            const next = { ...record, [level]: won ? { ...current, won: current.won + 1 } : { ...current, lost: current.lost + 1 } }
            set({ record: next })
            return next
        },
    }),
    {
        name: "fun-math",
        version: 1,
        save: ({ level, record }) => ({ level, record }),
        repair: (saved) => {
            const s = (saved && typeof saved === "object" ? saved : {}) as { level?: unknown; record?: unknown }
            const record: FunMathRecordT = {}
            if (s.record && typeof s.record === "object") {
                for (const [level, result] of Object.entries(s.record as Record<string, { won?: unknown; lost?: unknown } | null>)) {
                    record[level] = { won: count(result?.won), lost: count(result?.lost) }
                }
            }
            return { level: typeof s.level === "string" ? s.level : null, record }
        },
    },
)
