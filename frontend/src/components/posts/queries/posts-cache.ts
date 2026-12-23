"use client"
import { useCallback } from "react"
import { useQueryClient, type QueryKey } from "@tanstack/react-query"
import { Endpoints } from "@/shared/constants";
import { PostTypes } from "@/shared/types";

/** Every cached request of the posts API (lists, one post, comments ...) uses a key that starts with this url. */
const isPostsKey = (key: QueryKey) =>
    typeof key[0] === "string" && key[0].startsWith(`${Endpoints.apiURL}/posts`)

/**
 * Helpers that keep the react-query cache of the posts in sync after a change:
 * - `updatePost` replaces one post in every cached list / detail (like, dislike ...) without a request;
 * - `invalidatePosts` marks all cached lists as stale (after add / edit / delete): the lists on screen reload, the rest on the next visit.
 */
export function usePostsCache() {
    const queryClient = useQueryClient()

    const updatePost = useCallback((post: PostTypes) => {
        queryClient.setQueriesData<any>({ predicate: q => isPostsKey(q.queryKey) }, (old: any) => {
            if (!old) return old
            if (Array.isArray(old.posts)) return { ...old, posts: old.posts.map((item: PostTypes) => item.id === post.id ? post : item) }
            if (old.post?.id === post.id) return { ...old, post }
            return old
        })
    }, [queryClient])

    const invalidatePosts = useCallback(
        () => queryClient.invalidateQueries({ predicate: q => isPostsKey(q.queryKey) }),
        [queryClient]
    )

    return { updatePost, invalidatePosts }
}
