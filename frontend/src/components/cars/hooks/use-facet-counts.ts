"use client"

import { useMemo } from "react"
import { LIST_FILTER_KEYS } from "../constants"
import { CARS } from "../lib/cars-data"
import { facetCounts } from "../lib/filter-cars"
import type { ListFilterKey } from "../types"
import { useCarSearchText } from "./use-car-search-text"
import { useCarsFilters } from "./use-cars-filters"

/** For every list filter, how many cars each of its values would show right now. */
export function useFacetCounts(): Record<ListFilterKey, Record<string, number>> {
    const filters = useCarsFilters()
    const searchText = useCarSearchText()
    return useMemo(() => {
        const now = new Date().getFullYear()
        const counts = {} as Record<ListFilterKey, Record<string, number>>
        for (const key of LIST_FILTER_KEYS) counts[key] = facetCounts(CARS, filters, searchText, key, now)
        return counts
    }, [filters, searchText])
}
