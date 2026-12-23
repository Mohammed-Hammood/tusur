"use client"
import { useEffect, useMemo, useRef } from "react"
import { paginate } from "../lib/paginate"
import { useCarsFiltersStore } from "../store/cars-filters-store"
import { useCarsFilters } from "./use-cars-filters"

/**
 * One page of the filtered cars or companies. The page goes back to the first when a filter changes (a shared
 * link's page is kept: it comes with its filters), and the list starts at the top when another page is chosen.
 */
export function usePagedList<T>(items: readonly T[]) {
    const filters = useCarsFilters()
    const ready = useCarsFiltersStore((state) => state.ready)
    const page = useCarsFiltersStore((state) => state.page)
    const setPage = useCarsFiltersStore((state) => state.setPage)
    const key = JSON.stringify(filters)
    const lastKey = useRef<string | null>(null)

    useEffect(() => {
        if (!ready) return
        if (lastKey.current !== null && lastKey.current !== key) setPage(1)
        lastKey.current = key
    }, [ready, key, setPage])

    const paged = useMemo(() => paginate(items, page, filters.pageSize), [items, page, filters.pageSize])
    return { ...paged, total: items.length, pageSize: filters.pageSize, setPage }
}
