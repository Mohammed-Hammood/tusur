import { create } from "zustand"
import type { SetStateAction } from "react"
import type { AppsFiltersT } from "@/shared/types"
import { DefaultAppsFilters } from "@/shared/constants/filters"

type AppsFiltersStore = {
    /** Filters of the apps page ([locale]/apps). Kept here so they survive leaving and returning to the page. */
    filters: AppsFiltersT
    /** Works like a React state setter: pass the new filters, or a function that receives the current ones. */
    setFilters: (value: SetStateAction<AppsFiltersT>) => void
    resetFilters: () => void
}

export const useAppsFiltersStore = create<AppsFiltersStore>((set) => ({
    filters: { ...DefaultAppsFilters },
    setFilters: (value) => set((state) => ({ filters: typeof value === "function" ? value(state.filters) : value })),
    resetFilters: () => set({ filters: { ...DefaultAppsFilters } }),
}))
