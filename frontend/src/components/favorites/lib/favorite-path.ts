import { Apps } from "@/shared/constants/apps-list"
import { AppRoutes } from "@/shared/routes"
import type { FavoriteObjectTypes } from "@/shared/types"

/** The page a favorite opens ("" when its type has none). */
export function favoritePath(item: FavoriteObjectTypes): string {
    switch (item.type) {
        case "Book":
            return AppRoutes.book({ book_id: item.objectId, library_id: item.library ?? "" })
        case "Movie":
            return AppRoutes.movie({ movie_id: item.objectId, movie_slug: item.slug })
        case "Article":
            return AppRoutes.article({ article_id: item.objectId, article_slug: item.title.replaceAll(" ", "+") })
        case "Quote":
            // the quotes page searches the quote (its filters can reset the search)
            return `${AppRoutes.quotes}?query=${encodeURIComponent(item.title)}`
        case "Hadith":
            // the hadith's own page, saved with the favorite
            return item.slug
        case "Image":
            return AppRoutes.images
        case "Tracker":
            return AppRoutes.tracker({ tracker_id: Number(item.objectId) })
        case "App":
            return Apps.find((app) => app.id.toString() === item.objectId.toString())?.path ?? ""
        default:
            return ""
    }
}
