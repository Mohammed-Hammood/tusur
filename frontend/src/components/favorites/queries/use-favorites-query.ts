"use client"
import { useCallback, useMemo, useState } from "react"
import { useFavoritesList } from "@/components/shared/favorite-toggler"
import { DEFAULT_FAVORITES_FILTERS } from "../constants"
import { countByType, favoritePath, filterFavorites } from "../lib"
import type { FavoriteItemT, FavoritesFiltersT } from "../types"

/** The favorites of the user with the filters of the page. Filtering by type / title and paging are done on the client. */
export function useFavoritesQuery() {
    const [filters, setFilters] = useState<FavoritesFiltersT>(DEFAULT_FAVORITES_FILTERS)
    const { favorites: all, isLoading } = useFavoritesList()

    const { total, favorites } = useMemo(() => {
        const result = filterFavorites(all, filters)
        return { total: result.total, favorites: result.page.map((item): FavoriteItemT => ({ ...item, path: favoritePath(item) })) }
    }, [all, filters])

    const counts = useMemo(() => countByType(all, filters.query), [all, filters.query])

    const resetFilters = useCallback(() => setFilters(DEFAULT_FAVORITES_FILTERS), [])

    return {
        isLoading,
        /** The user has no favorites at all (not only none that match the filters). */
        isEmpty: !isLoading && all.length === 0,
        favorites,
        total,
        counts,
        filters,
        setFilters,
        resetFilters,
    }
}

export type FavoritesQueryT = ReturnType<typeof useFavoritesQuery>
