import { createPersistedStore } from "@/shared/lib/persisted-store"
import { DEFAULT_TECHNOLOGIES_FILTERS } from "../constants"
import { pickFilters } from "../lib/pick-filters"
import { repairTechnologiesFilters } from "../lib/saved-filters"
import type { TechnologiesFilterActions, TechnologiesFilters } from "../types"

type TechnologiesFiltersStore = TechnologiesFilters & TechnologiesFilterActions & {
    /** False until the saved filters are read on the client (the server and the first render use the defaults). */
    ready: boolean
    /** The page of the list that is open (1 is the first). Kept in memory and in the address, not saved: a visit starts at the first page. */
    page: number
    /** Reads the saved filters; the filters and the page of a shared link (`?category=...&page=2`), when given, win over them. */
    load: (shared?: TechnologiesFilters | null, page?: number) => void
}

const toggle = <T,>(list: T[], item: T): T[] => (list.includes(item) ? list.filter((value) => value !== item) : [...list, item])

/** The catalogue's filters, saved on this device under `wot:technologies` (see `createPersistedStore`). */
export const useTechnologiesFiltersStore = createPersistedStore<TechnologiesFiltersStore, TechnologiesFilters>(
    (set, get, api) => ({
        ...DEFAULT_TECHNOLOGIES_FILTERS,
        ready: false,
        page: 1,
        load: (shared, page = 1) => {
            const apply = () => set(shared ? { ...shared, page, ready: true } : { page, ready: true })
            if (api.persist.hasHydrated()) apply()
            else void Promise.resolve(api.persist.rehydrate()).then(apply)
        },
        setSearch: (search) => set({ search }),
        toggleField: (id) => set({ fields: toggle(get().fields, id) }),
        toggleCategory: (id) => set({ categories: toggle(get().categories, id) }),
        toggleEra: (id) => set({ eras: toggle(get().eras, id) }),
        toggleSource: (id) => set({ sources: toggle(get().sources, id) }),
        toggleOpenSource: () => set({ openSource: !get().openSource }),
        toggleCountry: (id) => set({ countries: toggle(get().countries, id) }),
        // typing and execution belong to languages: another category clears them
        setCategory: (id) => set(id === "language" ? { categories: [id] } : { categories: id ? [id] : [], typing: [], execution: [] }),
        setField: (id) => set({ fields: id ? [id] : [] }),
        setEra: (id) => set({ eras: id ? [id] : [] }),
        setSource: (id) => set({ sources: id ? [id] : [] }),
        setCountry: (id) => set({ countries: id ? [id] : [] }),
        setPlatform: (id) => set({ platforms: id ? [id] : [] }),
        setPricing: (id) => set({ pricing: id ? [id] : [] }),
        setTyping: (id) => set({ typing: id ? [id] : [] }),
        setExecution: (id) => set({ execution: id ? [id] : [] }),
        setStatus: (id) => set({ statuses: id ? [id] : [] }),
        setLicense: (id) => set({ licenses: id ? [id] : [] }),
        setSort: (sort) => set({ sort }),
        setPageSize: (pageSize) => set({ pageSize, page: 1 }),
        setPage: (page) => set({ page }),
        reset: () => set({ ...DEFAULT_TECHNOLOGIES_FILTERS, page: 1 }),
    }),
    {
        name: "technologies",
        version: 1,
        // the search is saved while it is typed: only the last value of a burst is written
        saveDelay: 300,
        save: pickFilters,
        repair: repairTechnologiesFilters,
    },
)
