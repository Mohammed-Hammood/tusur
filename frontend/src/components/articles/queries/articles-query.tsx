"use client"
import { useCallback, useState } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { Endpoints } from "@/shared/constants";
import { DefaultArticlesFilters } from "../constants"
import { ArticlesFiltersTypes } from "@/shared/types";
import { useAuth } from "@/components/shared/hooks";
import { fetchArticles as queryFn } from "./articles-api"

/**
 * List of articles. Every url (filters) is cached by react-query, so going back to a filter you already
 * opened is instant, and the previous list stays on screen while the next one loads:
 * `isLoading` is only the very first load, `isFetching` is true only while a url that is not cached yet is loading
 * (the previous list is shown as a placeholder). Background refetches of an already cached url don't count,
 * so going back to a page you already opened doesn't fade the list or disable the filters.
 * The first page is prefetched on the server (articles/layout.tsx) and arrives already in the cache.
 * `initialFilters`: where the list starts and what "Reset" goes back to (the profile pages: `author` = a handle).
 */
export const ArticlesQuery = (initialFilters: ArticlesFiltersTypes = DefaultArticlesFilters) => {
    const [filters, setFilters] = useState<ArticlesFiltersTypes>(initialFilters)
    const url = Endpoints.articles(filters)
    // logged in users also get their own drafts (admins: every draft); visitors share the cached list prefetched on the server (no token)
    const { token } = useAuth()

    const { isPending, isPlaceholderData, isError, data, refetch } = useQuery({
        queryKey: token ? [url, token] : [url],
        queryFn,
        placeholderData: keepPreviousData,
    })

    const resetFilters = useCallback(() => setFilters(initialFilters), [initialFilters])

    return {
        articles: data?.articles ?? [],
        articles_count: data?.articles_count ?? 0,
        isLoading: isPending,
        isFetching: isPlaceholderData,
        isError,
        filters,
        refetch,
        setFilters,
        resetFilters,
    }
}
