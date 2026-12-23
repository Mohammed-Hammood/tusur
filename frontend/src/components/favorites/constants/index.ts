import type { ObjectsTypes } from "@/shared/types"
import type { FavoritesFiltersT } from "../types"

/** The types of the filter, in this order ("All" first). */
export const FAVORITE_TYPES: readonly ObjectsTypes[] = ["All", "Movie", "Book", "Article", "Quote", "Hadith", "App"]

/** Choices of "Per page". */
export const FAVORITES_PAGE_SIZES = [5, 10, 20] as const

export const DEFAULT_FAVORITES_FILTERS: FavoritesFiltersT = {
    query: "",
    activeType: "All",
    page: 1,
    limit: 10,
}
