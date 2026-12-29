import { request, type QueryCtx } from "@/shared/api/request"
import { toArticle, type BackendArticleT, type BackendPageT } from "@/shared/api/backend"
import type { ArticleTypes } from "@/shared/types";

export type ArticlesResponse = { articles: ArticleTypes[]; articles_count: number }
export type ArticleResponse = { article: ArticleTypes }

/**
 * The list of articles (new API). `queryKey[1]`: the token, if any (authors also get their drafts, admins every draft).
 * Also used by the server prefetch in articles/layout.tsx (no token there).
 */
export const fetchArticles = async ({ queryKey, signal }: QueryCtx): Promise<ArticlesResponse> => {
    const page = await request<BackendPageT<BackendArticleT>>(queryKey[0], { signal, token: queryKey[1] || null })
    return { articles: page.items.map(toArticle), articles_count: page.count }
}

/** One article by its url (the article page, its metadata and its server prefetch). */
export const fetchArticle = async (url: string, token?: string | null): Promise<ArticleResponse> =>
    ({ article: toArticle(await request<BackendArticleT>(url, { token })) })
