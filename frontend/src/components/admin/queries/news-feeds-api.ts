import { request, type QueryCtx } from "@/shared/api/request"
import type { NewsSourceStatusT } from "@/shared/types/news"

/** The answer of the news app's feeds, read by the site's own API route (see app/api/news/status). */
export const NEWS_STATUS_URL = "/api/news/status"

export function fetchNewsFeedStatuses({ signal }: QueryCtx): Promise<NewsSourceStatusT[]> {
    return request<NewsSourceStatusT[]>(NEWS_STATUS_URL, { signal })
}
