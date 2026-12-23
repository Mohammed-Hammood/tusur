"use client"
import { useInfiniteQuery } from "@tanstack/react-query"
import { useAuth } from "@/components/shared/hooks"
import { fetchRaters, RATERS_PAGE_SIZE, ratersKey } from "../queries/ratings-api"

/** The raters of an article, page by page. `enabled`: only the author (and the admins) may load them. */
export function useRaters(articleId: number, enabled: boolean) {
    const { token } = useAuth()
    const query = useInfiniteQuery({
        queryKey: [...ratersKey(articleId), token],
        queryFn: ({ pageParam, signal }) => fetchRaters(articleId, pageParam, token, signal),
        initialPageParam: 1,
        getNextPageParam: (last, pages) => (pages.length * RATERS_PAGE_SIZE < last.count ? pages.length + 1 : undefined),
        enabled: enabled && !!token,
        retry: false,
    })
    const first = query.data?.pages[0]
    return {
        ...query,
        raters: query.data?.pages.flatMap(page => page.items) ?? [],
        count: first?.count ?? 0,
        average: first?.average ?? null,
    }
}
