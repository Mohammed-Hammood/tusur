"use client"
import { useCallback } from "react"
import { useQueryClient, type QueryKey } from "@tanstack/react-query"

/** Every cached request of the articles API (lists and one article) has a url with "/articles" (`/articles?...`, `/articles/12`). */
const isArticlesKey = (key: QueryKey) => typeof key[0] === "string" && /\/articles(\/|\?|$)/.test(key[0])

/**
 * After an article is added / edited / deleted: marks every cached articles request as stale.
 * The ones on screen reload right away, the rest on the next visit.
 */
export function useArticlesCache() {
    const queryClient = useQueryClient()
    const invalidateArticles = useCallback(
        () => queryClient.invalidateQueries({ predicate: q => isArticlesKey(q.queryKey) }),
        [queryClient]
    )
    return { invalidateArticles }
}
