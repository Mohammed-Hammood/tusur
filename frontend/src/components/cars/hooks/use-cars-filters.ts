"use client"
import { useShallow } from "zustand/react/shallow"
import { pickFilters } from "../lib/pick-filters"
import { useCarsFiltersStore } from "../store/cars-filters-store"
import type { CarsFilters } from "../types"

/** The current filters, as one object that only changes when a filter does. */
export function useCarsFilters(): CarsFilters {
    return useCarsFiltersStore(useShallow(pickFilters))
}
