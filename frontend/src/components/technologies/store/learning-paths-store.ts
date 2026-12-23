import { createPersistedStore } from "@/shared/lib/persisted-store"
import { repairLearningPaths, type LearningPaths } from "../lib/learning-paths"

type LearningPathsStore = LearningPaths & {
    /** False until the saved choices are read on the client. */
    ready: boolean
    load: () => void
    /** Chooses a technology for a "pick one" step of a map, or clears the step with null. */
    setPick: (field: string, stage: string, id: string | null) => void
    /** Replaces every choice of a map (from a shared link). */
    setPicks: (field: string, picks: Record<string, string>) => void
}

/** The choices made on the interactive learning maps, saved on this device under `wot:technologies-paths`. */
export const useLearningPathsStore = createPersistedStore<LearningPathsStore, LearningPaths>(
    (set, get, api) => ({
        picks: {},
        ready: false,
        load: () => {
            const apply = () => set({ ready: true })
            if (api.persist.hasHydrated()) apply()
            else void Promise.resolve(api.persist.rehydrate()).then(apply)
        },
        setPick: (field, stage, id) => {
            const current = { ...(get().picks[field] ?? {}) }
            if (id) current[stage] = id
            else delete current[stage]
            set({ picks: { ...get().picks, [field]: current } })
        },
        setPicks: (field, picks) => set({ picks: { ...get().picks, [field]: picks } }),
    }),
    {
        name: "technologies-paths",
        version: 1,
        save: ({ picks }) => ({ picks }),
        repair: repairLearningPaths,
    },
)
