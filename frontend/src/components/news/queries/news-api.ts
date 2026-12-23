import { request, type QueryCtx } from "@/shared/api/request"
import { NEWS_API_URL, NEWS_QUERY_KEY } from "../constants"
import type { NewsLanguageT, NewsResponseT } from "../types"

export const newsQueryKey = (language: NewsLanguageT): string[] => [NEWS_QUERY_KEY, language]

/** The technology news of one language (GET /api/news?lang=..., read from the feeds by the API route). */
export function fetchNews({ queryKey, signal }: QueryCtx): Promise<NewsResponseT> {
    const [, language] = queryKey
    return request<NewsResponseT>(`${NEWS_API_URL}?lang=${encodeURIComponent(language)}`, { signal })
}
