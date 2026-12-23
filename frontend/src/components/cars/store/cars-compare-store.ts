import { createPersistedStore } from "@/shared/lib/persisted-store"
import { MAX_COMPARE_CARS, repairCompareIds } from "../lib/compare"

type CompareData = { ids: string[] }

type CarsCompareStore = CompareData & {
    /** False until the saved cars are read on the client (the server and the first render have none). */
    ready: boolean
    /** Reads the saved cars; the cars of a shared comparison link, when given, win over them. */
    load: (shared?: string[] | null) => void
    /** Adds the car, or removes it when it is already chosen. A full list does not take another car. */
    toggle: (id: string) => void
    remove: (id: string) => void
    clear: () => void
}

/** The cars chosen for comparison, saved on this device under `wot:cars-compare`. */
export const useCarsCompareStore = createPersistedStore<CarsCompareStore, CompareData>(
    (set, get, api) => ({
        ids: [],
        ready: false,
        load: (shared) => {
            const apply = () => set(shared ? { ids: shared, ready: true } : { ready: true })
            if (api.persist.hasHydrated()) apply()
            else void Promise.resolve(api.persist.rehydrate()).then(apply)
        },
        toggle: (id) => {
            const { ids } = get()
            if (ids.includes(id)) set({ ids: ids.filter((item) => item !== id) })
            else if (ids.length < MAX_COMPARE_CARS) set({ ids: [...ids, id] })
        },
        remove: (id) => set({ ids: get().ids.filter((item) => item !== id) }),
        clear: () => set({ ids: [] }),
    }),
    {
        name: "cars-compare",
        version: 1,
        save: (state) => ({ ids: state.ids }),
        repair: (saved) => ({ ids: repairCompareIds(saved) }),
    },
)
