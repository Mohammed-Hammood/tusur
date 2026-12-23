import { createPersistedStore } from "@/shared/lib/persisted-store"
import { DEFAULT_CARS_FILTERS } from "../constants"
import { pickFilters } from "../lib/pick-filters"
import { repairCarsFilters } from "../lib/saved-filters"
import type { CarsFilterActions, CarsFilters } from "../types"

type CarsFiltersStore = CarsFilters &
    CarsFilterActions & {
        /** False until the saved filters are read on the client (the server and the first render use the defaults). */
        ready: boolean
        /** The page of the list that is open (1 is the first). Kept in memory and in the address, not saved: a visit starts at the first page. */
        page: number
        /** Reads the saved filters; the filters and the page of a shared link (`?fuel=electric&page=2`), when given, win over them. */
        load: (shared?: CarsFilters | null, page?: number) => void
    }

function toggle<T>(list: readonly T[], item: T): T[] {
    return list.includes(item) ? list.filter((value) => value !== item) : [...list, item]
}

/** The catalog's filters, saved on this device under `wot:cars` (see `createPersistedStore`). */
export const useCarsFiltersStore = createPersistedStore<CarsFiltersStore, CarsFilters>(
    (set, get, api) => ({
        ...DEFAULT_CARS_FILTERS,
        ready: false,
        page: 1,
        load: (shared, page = 1) => {
            const apply = () => set(shared ? { ...shared, page, ready: true } : { page, ready: true })
            if (api.persist.hasHydrated()) apply()
            else void Promise.resolve(api.persist.rehydrate()).then(apply)
        },
        setSearch: (search) => set({ search }),
        toggle: (key, value) => set({ [key]: toggle(get()[key] as readonly unknown[], value) } as Partial<CarsFilters>),
        setList: (key, values) => set({ [key]: values } as Partial<CarsFilters>),
        setRange: (key, range) => set({ [key]: range }),
        setFlag: (key, value) => set({ [key]: value }),
        setSort: (sort) => set({ sort }),
        setView: (view) => set({ view }),
        setCountries: (countries) => set({ countries }),
        setCompanySort: (companySort) => set({ companySort }),
        setPage: (page) => set({ page }),
        setPageSize: (pageSize) => set({ pageSize, page: 1 }),
        reset: () => set({ ...DEFAULT_CARS_FILTERS, page: 1 }),
    }),
    {
        name: "cars",
        version: 2,
        // version 1 saved the old default order (oldest first): drop it so the new default (newest first) applies
        migrate: (saved) => ({ ...(saved as object), sort: undefined, companySort: undefined }),
        // the search is saved while it is typed: only the last value of a burst is written
        saveDelay: 300,
        save: pickFilters,
        repair: repairCarsFilters,
    },
)
