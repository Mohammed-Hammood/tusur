import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import type { FavoriteObjectTypes } from "@/shared/types"

/** Removes a saved object (movie, book, article ...) from the favorites of the user. */
export const removeFavorite = (item: FavoriteObjectTypes, token: string | null) =>
    request<void>(Endpoints.favorite(item.id), { method: "DELETE", token })
