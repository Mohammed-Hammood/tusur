"use client"
import { useQuery } from "@tanstack/react-query"
import { Endpoints } from "@/shared/constants"
import type { ArticleTypes } from "@/shared/types"
import { fetchArticles as queryFn } from "./articles-api"

/** Similar articles shown at most (the current one is left out of the list). */
export const SIMILAR_ARTICLES_LIMIT = 10

/**
 * Articles of the same category as `article`, the best rated first (the articles list endpoint
 * with `category` and `order=rating`). One more than shown is asked for, because the current article may be among them.
 */
export function useSimilarArticles(article: Pick<ArticleTypes, "id" | "category"> | null | undefined) {
    const category = article?.category?.toLowerCase()
    const url = Endpoints.articles({ page: 1, limit: SIMILAR_ARTICLES_LIMIT + 1, query: "", order: "rating", category: category ?? "", language: "all" })

    const { data, isPending, isError } = useQuery({
        queryKey: [url],
        queryFn,
        enabled: !!category,
        staleTime: 5 * 60 * 1000,
    })

    const articles: ArticleTypes[] = (data?.articles ?? []).filter(item => item.id !== article?.id).slice(0, SIMILAR_ARTICLES_LIMIT)
    return { articles, isLoading: !!category && isPending, isError }
}
