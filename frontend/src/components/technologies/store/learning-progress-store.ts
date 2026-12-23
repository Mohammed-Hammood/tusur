import { createPersistedStore } from "@/shared/lib/persisted-store"
import { repairLearningProgress, type LearningProgress } from "../lib/learning-progress"

type LearningProgressStore = LearningProgress & {
    /** False until the saved progress is read on the client. */
    ready: boolean
    load: () => void
    toggleLearned: (id: string) => void
    /** Forgets these technologies (the items of one map). */
    forget: (ids: readonly string[]) => void
}

/** The technologies ticked as learned on the learning maps, saved on this device under `wot:technologies-learning`. */
export const useLearningProgressStore = createPersistedStore<LearningProgressStore, LearningProgress>(
    (set, get, api) => ({
        learned: [],
        ready: false,
        load: () => {
            const apply = () => set({ ready: true })
            if (api.persist.hasHydrated()) apply()
            else void Promise.resolve(api.persist.rehydrate()).then(apply)
        },
        toggleLearned: (id) => {
            const { learned } = get()
            set({ learned: learned.includes(id) ? learned.filter((item) => item !== id) : [...learned, id] })
        },
        forget: (ids) => set({ learned: get().learned.filter((id) => !ids.includes(id)) }),
    }),
    {
        name: "technologies-learning",
        version: 1,
        save: ({ learned }) => ({ learned }),
        repair: repairLearningProgress,
    },
)
