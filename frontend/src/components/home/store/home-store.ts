import { createPersistedStore } from "@/shared/lib/persisted-store"

/** What is saved on this device (under `wot:home`). */
type HomeStorageT = {
    /** The rain sound was left on: it starts again at the first click. */
    rainSound: boolean
}

type HomeStore = HomeStorageT & {
    setRainSound: (on: boolean) => void
}

/** Choices of the home page kept on this device. */
export const useHomeStore = createPersistedStore<HomeStore, HomeStorageT>(
    (set) => ({
        rainSound: false,
        setRainSound: (rainSound) => set({ rainSound }),
    }),
    {
        name: "home",
        version: 1,
        save: ({ rainSound }) => ({ rainSound }),
        repair: (saved) => ({ rainSound: (saved as Partial<HomeStorageT> | null)?.rainSound === true }),
    },
)
