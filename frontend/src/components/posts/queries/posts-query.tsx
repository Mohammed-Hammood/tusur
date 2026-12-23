"use client"
import { useCallback, useEffect, useState } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useAuth } from "@/components/shared/hooks"
import { Endpoints } from "@/shared/constants";
import { DefaultPostsFilters } from "../constants"
import { fetchPost, fetchPosts } from "./posts-api"
import { PostsFiltersTypes } from "@/shared/types";
import { usePostsCache } from "./posts-cache"

/**
 * Shared logic of the lists of posts: the filters live here, every url is cached by react-query
 * (going back to a filter you already opened is instant), and the previous list stays on screen
 * while the next one loads (`isFetching` disables the filters, `isLoading` is only the very first load).
 */
function usePostsList(getUrl: (filters: PostsFiltersTypes) => string, enabled: boolean, resetKey?: string) {
    const { token } = useAuth()
    const { updatePost } = usePostsCache()
    const [filters, setFilters] = useState<PostsFiltersTypes>(DefaultPostsFilters)
    const url = getUrl(filters)

    const { data, isPending, isFetching, isError, refetch } = useQuery({
        queryKey: [url],
        queryFn: ctx => fetchPosts({ ...ctx, token }),
        enabled: !!token && enabled,
        placeholderData: keepPreviousData,
    })

    // A different user (profile pages): start from the default filters again.
    useEffect(() => { setFilters(DefaultPostsFilters) }, [resetKey])

    const patchFilters = useCallback((patch: Partial<PostsFiltersTypes>) => setFilters(s => ({ ...s, ...patch })), [])
    const resetFilters = useCallback(() => setFilters(DefaultPostsFilters), [])

    return {
        posts: data?.posts ?? [],
        posts_count: data?.posts_count ?? 0,
        isLoading: isPending && isFetching,
        isFetching,
        isError,
        filters,
        setFilters,
        patchFilters,
        resetFilters,
        refetch,
        setPost: updatePost,
    }
}

/** All posts (the /posts page). */
export const PostsQuery = () => usePostsList(Endpoints.posts, true)

/** Posts of one user (the profile pages). */
export const ProfilePostsQuery = (domain: string | undefined) =>
    usePostsList(filters => Endpoints.profilePosts({ ...filters, domain: domain ?? "" }), !!domain, domain)

/** One post (the post detail page). Cached, and kept in sync by `usePostsCache().updatePost`. */
export const PostQuery = (post_id: string | number) => {
    const { token } = useAuth()
    const url = Endpoints.post({ post_id })
    const { data, isPending } = useQuery({
        queryKey: [url],
        queryFn: ctx => fetchPost({ ...ctx, token }),
        enabled: !!token && Number(post_id) > 0,
    })
    return { post: data?.post ?? null, isLoading: isPending }
}
