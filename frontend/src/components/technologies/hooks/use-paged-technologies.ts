"use client"
import { useEffect, useMemo, useRef } from "react"
import { useShallow } from "zustand/react/shallow"
import { paginate } from "../lib/paginate"
import { pickFilters } from "../lib/pick-filters"
import { useTechnologiesFiltersStore } from "../store/technologies-filters-store"
import type { Technology } from "../types"

/**
 * One page of the filtered technologies. The page goes back to the first when a filter changes (a shared link's
 * page is kept: it comes with its filters).
 */
export function usePagedTechnologies(technologies: readonly Technology[]) {
    const filters = useTechnologiesFiltersStore(useShallow(pickFilters))
    const ready = useTechnologiesFiltersStore((state) => state.ready)
    const page = useTechnologiesFiltersStore((state) => state.page)
    const setPage = useTechnologiesFiltersStore((state) => state.setPage)
    const key = JSON.stringify(filters)
    const lastKey = useRef<string | null>(null)

    useEffect(() => {
        if (!ready) return
        if (lastKey.current !== null && lastKey.current !== key) setPage(1)
        lastKey.current = key
    }, [ready, key, setPage])

    const paged = useMemo(() => paginate(technologies, page, filters.pageSize), [technologies, page, filters.pageSize])
    return { ...paged, total: technologies.length, pageSize: filters.pageSize, setPage }
}
