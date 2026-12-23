import { ApiError, request } from "@/shared/api/request"
import { toComment, toPost, type BackendCommentT, type BackendPostT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"
import type { PostReactionT, PostVisibilityT } from "@/shared/types"

/** What the form sends to add (`id: 0`) or update (`id` of the post) a post. */
export type SavePostInput = {
    id: number
    title: string
    description: string
    category: string
    visibility: PostVisibilityT
    /** The ids of the images. */
    images: number[]
}

/** The new API answers 204 (no body) to a delete: `request` would call that a broken answer. */
const sendDelete = async (url: string, token: string | null): Promise<void> => {
    const res = await fetch(url, { method: "DELETE", headers: token ? { Authorization: `Token ${token}` } : {} })
    if (!res.ok) throw new ApiError(res.status, await res.json().catch(() => null), url)
}

/** Adds a new post (`id` is 0) or updates the visitor's own post. Any logged in user can post. */
export const savePost = async ({ id, title, description, category, visibility, images }: SavePostInput, token: string | null) => {
    const body = { title, body: description, category, visibility, image_ids: images }
    const post = id
        ? await request<BackendPostT>(Endpoints.post({ post_id: id }), { method: "PATCH", body, token })
        : await request<BackendPostT>(`${Endpoints.apiURL}/posts`, { method: "POST", body, token })
    return toPost(post)
}

/** Deletes a post (its author, or an admin). */
export const deletePost = (postId: number, token: string | null) => sendDelete(Endpoints.post({ post_id: postId }), token)

type Reactions = { likes: number; dislikes: number; my_reaction: PostReactionT }

/** Sets (or removes, with null) the visitor's reaction. `url` is `Endpoints.postReaction` or `postCommentReaction`. Answers the new counts. */
export const setReaction = ({ url, reaction }: { url: string; reaction: PostReactionT }, token: string | null) =>
    reaction
        ? request<Reactions>(url, { method: "PUT", body: { reaction }, token })
        : request<Reactions>(url, { method: "DELETE", token })

export const addComment = async (postId: number, text: string, token: string | null) =>
    toComment(await request<BackendCommentT>(`${Endpoints.apiURL}/posts/${postId}/comments`, { method: "POST", body: { body: text }, token }))

export const editComment = async (postId: number, commentId: number, text: string, token: string | null) =>
    toComment(await request<BackendCommentT>(Endpoints.postComment({ postId, commentId }), { method: "PATCH", body: { body: text }, token }))

export const deleteComment = (postId: number, commentId: number, token: string | null) =>
    sendDelete(Endpoints.postComment({ postId, commentId }), token)
