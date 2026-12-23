// Request of the favorites heart. It lives with the shared component, so shared code does not import a mini-app.
import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import type { Libraries, ObjectsTypes } from "@/shared/types"

/** The object (movie, quote, article ...) that is added to / removed from the favorites. */
export type FavoriteInput = {
    objectId: string | number
    image: string
    title: string
    appName: ObjectsTypes
    library?: Libraries
    type: ObjectsTypes
    slug: string
}

/** "Article" -> "article" (the API's kinds). */
export const favoriteKind = (type: ObjectsTypes): string => type.toLowerCase()

/** Adds the object to the favorites (POST /favorites) or removes it (DELETE /favorites?kind=&object_id=). */
export const setFavorite = ({ favorite, add }: { favorite: FavoriteInput; add: boolean }, token: string | null) => {
    const kind = favoriteKind(favorite.type)
    if (!add) return request<void>(Endpoints.favoriteOf(kind, favorite.objectId), { method: "DELETE", token })
    return request<unknown>(Endpoints.favoritesBase, {
        method: "POST",
        body: {
            kind,
            object_id: String(favorite.objectId),
            title: (favorite.title || "-").slice(0, 500),
            path: favorite.slug ?? "",
            // the API keeps full links only (an image of the site is a relative path)
            image_url: /^https?:\/\//.test(favorite.image) ? favorite.image : "",
            library: favorite.library ?? "",
        },
        token,
    })
}
