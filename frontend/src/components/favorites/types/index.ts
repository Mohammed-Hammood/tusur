// Types used only by the favorites mini-app.
import type { FavoriteObjectTypes, ObjectsTypes } from "@/shared/types"

export interface FavoritesFiltersT {
    /** Search in the titles (applied by the Search button). */
    query: string
    activeType: ObjectsTypes
    page: number
    limit: number
}

/** A favorite with the link of the page it opens. */
export type FavoriteItemT = FavoriteObjectTypes & { path: string }
