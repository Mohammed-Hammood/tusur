"use client"
import { useQuery } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { Endpoints } from "@/shared/constants";
import { useAuth } from "@/components/shared/hooks";
import { fetchArticle } from "./articles-api"

/** One article (the article page). Cached per article, and refreshed by `useArticlesCache().invalidateArticles`. */
export const ArticleQuery = () => {
    const params = useParams<{ article_id: string, article_slug: string }>()
    const url = Endpoints.article(params.article_id)
    // with the token, authors also get their own drafts (admins: every draft)
    const { token } = useAuth()

    const { isPending, isFetching, data } = useQuery({
        // the same key as the server prefetch (layout.tsx) when there is no token
        queryKey: token ? [url, token] : [url],
        queryFn: ({ queryKey }) => fetchArticle(queryKey[0], queryKey[1] || null),
    })

    return {
        article: data?.article ?? null,
        isLoading: isPending,
        isFetching,
    }
}
