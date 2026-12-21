import { request } from "@/shared/api/request"
import type { BackendAuthorT, BackendPageT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"

/** Who rated an article, how (1-5) and when (`RaterSerializer` of the API). */
export type RaterT = {
    user: BackendAuthorT
    rating: number
    rated_at: string
}

export type RatersPageT = BackendPageT<RaterT> & { average: number | null }

/** How many raters a page brings ("Show more" loads the next page). */
export const RATERS_PAGE_SIZE = 20

/** The cache key of the raters of an article (shared by the summary card and the window). */
export const ratersKey = (articleId: number) => ["article-raters", articleId] as const

/** Who rated the article, newest first, with the average (only for its author and the admins). */
export const fetchRaters = (articleId: number, page: number, token: string | null, signal?: AbortSignal) =>
    request<RatersPageT>(Endpoints.articleRaters(articleId, { page, limit: RATERS_PAGE_SIZE }), { token, signal })
