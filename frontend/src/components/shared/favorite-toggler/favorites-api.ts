// The list of favorites lives here, with the shared heart: the favorites page and every card use it.
import { request } from "@/shared/api/request"
import type { BackendPageT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"
import type { FavoriteObjectTypes, Libraries, ObjectsTypes } from "@/shared/types";

/** The `limit` of `Endpoints.favorites` (the most the API gives in one page). */
const FAVORITES_PAGE_SIZE = 100

export type FavoritesResponse = { favoritesList: FavoriteObjectTypes[] }

/** A favorite of the new API (backend/favorites). */
type BackendFavoriteT = {
    id: number
    kind: string
    object_id: string
    title: string
    path: string
    image_url: string
    library: string
    created_at: string
    note?: string
}

/** "article" -> "Article" (the frontend's types). */
const toType = (kind: string): ObjectsTypes => (kind.charAt(0).toUpperCase() + kind.slice(1)) as ObjectsTypes

const toFavorite = (f: BackendFavoriteT): FavoriteObjectTypes => ({
    id: f.id,
    objectId: f.object_id,
    image: f.image_url,
    title: f.title,
    slug: f.path,
    type: toType(f.kind),
    library: (f.library || undefined) as Libraries | undefined,
    user: 0,
    timestamp: f.created_at,
    note: f.note ?? "",
})

/** Every favorite of the user: the first page, then the others together (100 a page). */
export const fetchFavorites = async ({ token }: { token: string | null }): Promise<FavoritesResponse> => {
    const first = await request<BackendPageT<BackendFavoriteT>>(Endpoints.favorites(1), { token })
    const pages = Math.ceil(first.count / FAVORITES_PAGE_SIZE)
    const rest = await Promise.all(
        Array.from({ length: Math.max(0, pages - 1) }, (_, index) => request<BackendPageT<BackendFavoriteT>>(Endpoints.favorites(index + 2), { token })),
    )
    return { favoritesList: [first, ...rest].flatMap((page) => page.items).map(toFavorite) }
}
