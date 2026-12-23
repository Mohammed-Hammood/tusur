"use client"

import { useMemo } from "react"
import { CARS } from "../lib/cars-data"
import { filterCars } from "../lib/filter-cars"
import { useCarSearchText } from "./use-car-search-text"
import { useCarsFilters } from "./use-cars-filters"

/** The cars that match the current filters. */
export function useFilteredCars() {
    const filters = useCarsFilters()
    const searchText = useCarSearchText()
    return useMemo(() => filterCars(CARS, filters, searchText), [filters, searchText])
}
