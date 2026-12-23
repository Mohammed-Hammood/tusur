import { request, type AuthQueryCtx } from "@/shared/api/request"
import { toComment, toPost, type BackendCommentT, type BackendPageT, type BackendPostT } from "@/shared/api/backend"
import type { PostCommentTypes, PostTypes } from "@/shared/types";

/** List of posts: all posts (/posts) or the posts of one user (profile pages). */
export const fetchPosts = async ({ queryKey, token, signal }: AuthQueryCtx): Promise<{ posts: PostTypes[]; posts_count: number }> => {
    const page = await request<BackendPageT<BackendPostT>>(queryKey[0], { token, signal })
    return { posts: page.items.map(toPost), posts_count: page.count }
}

/** One post (the post detail page). */
export const fetchPost = async ({ queryKey, token, signal }: AuthQueryCtx): Promise<{ post: PostTypes }> =>
    ({ post: toPost(await request<BackendPostT>(queryKey[0], { token, signal })) })

export type PostCommentsResponse = { comments: PostCommentTypes[]; comments_count: number }

/** The comments of one post, oldest first. */
export const fetchPostComments = async ({ queryKey, token, signal }: AuthQueryCtx): Promise<PostCommentsResponse> => {
    const page = await request<BackendPageT<BackendCommentT>>(queryKey[0], { token, signal })
    return { comments: page.items.map(toComment), comments_count: page.count }
}
