import type { FavoriteObjectTypes } from "@/shared/types"
import type { FavoritesFiltersT } from "../types"

const matchesQuery = (item: FavoriteObjectTypes, query: string): boolean =>
    !query || item.title.toLowerCase().includes(query)

/** The favorites the filters keep, and the ones of the current page. */
export function filterFavorites(list: FavoriteObjectTypes[], { activeType, query, page, limit }: FavoritesFiltersT) {
    const text = query.trim().toLowerCase()
    const filtered = list.filter((item) => (activeType === "All" || item.type === activeType) && matchesQuery(item, text))
    return { total: filtered.length, page: filtered.slice((page - 1) * limit, page * limit) }
}

/** How many favorites each type has, for the badges of the filter (it follows the search, not the type). "All" is the total. */
export function countByType(list: FavoriteObjectTypes[], query: string): Record<string, number> {
    const text = query.trim().toLowerCase()
    const counts: Record<string, number> = { All: 0 }
    for (const item of list) {
        if (!matchesQuery(item, text)) continue
        counts.All += 1
        counts[item.type] = (counts[item.type] ?? 0) + 1
    }
    return counts
}
