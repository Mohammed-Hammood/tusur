import { request } from "@/shared/api/request"
import type { BackendAuthorT, BackendPageT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"

/** A comment or a reply (`CommentReplySerializer` of the API). */
export type CommentReplyT = {
    id: number
    /** null: a top-level comment. */
    parent_id: number | null
    author: BackendAuthorT
    /** Who a reply answers (null for a comment). */
    reply_to: BackendAuthorT | null
    body: string
    likes_count: number
    /** Liked by the logged in user. */
    liked: boolean
    created_at: string
    updated_at: string
}

/** A top-level comment with all its replies, oldest first. */
export type CommentT = CommentReplyT & { replies: CommentReplyT[] }

export type CommentsOrderT = "newest" | "oldest"

/** How many top-level comments a page brings ("Show more" loads the next page). */
export const COMMENTS_PAGE_SIZE = 10
/** The longest comment the API accepts. */
export const COMMENT_MAX_LENGTH = 2000

export const fetchComments = (articleId: number, order: CommentsOrderT, page: number, token: string | null, signal?: AbortSignal) =>
    request<BackendPageT<CommentT>>(Endpoints.articleComments(articleId, { order, page, limit: COMMENTS_PAGE_SIZE }), { token, signal })

/** Comments the article, or replies to `parentId` (a reply to a reply joins the same thread). */
export const addComment = (articleId: number, body: string, parentId: number | null, token: string | null) =>
    request<CommentReplyT>(Endpoints.articleComments(articleId), { method: "POST", body: { body, parent_id: parentId }, token })

export const editComment = (commentId: number, body: string, token: string | null) =>
    request<CommentReplyT>(Endpoints.articleComment(commentId), { method: "PATCH", body: { body }, token })

export const deleteComment = (commentId: number, token: string | null) =>
    request<void>(Endpoints.articleComment(commentId), { method: "DELETE", token })

export const likeComment = (commentId: number, like: boolean, token: string | null) =>
    request<{ liked: boolean; likes_count: number }>(Endpoints.articleCommentLike(commentId), { method: like ? "PUT" : "DELETE", token })
