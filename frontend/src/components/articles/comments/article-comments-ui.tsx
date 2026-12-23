"use client"
import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { RiChat3Line, RiDeleteBinLine, RiEditLine, RiHeart3Fill, RiHeart3Line, RiReplyLine } from "react-icons/ri"
import { useAuthModals } from "@/components/shared/auth-modals"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
    Button,
    Card,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Skeleton,
    Textarea,
} from "@/components/shared/shadcn-ui"
import { DEFAULT_AVATAR } from "@/shared/api/backend"
import { cn, timeAgo } from "@/shared/lib"
import { AppRoutes } from "@/shared/routes"
import {
    addComment,
    COMMENT_MAX_LENGTH,
    COMMENTS_PAGE_SIZE,
    deleteComment,
    editComment,
    fetchComments,
    likeComment,
    type CommentReplyT,
    type CommentsOrderT,
    type CommentT,
} from "./comments-api"
import { formatDateTime } from "@/shared/lib/datetime"

/** The cache key of every comments list of an article (all orders and pages). */
const commentsKey = (articleId: number) => ["article-comments", articleId] as const

/** A comment was saved longer than this after its creation: it shows "(edited)". */
const EDITED_AFTER_MS = 2000

/** Reloads the comments of the article after a change. */
function useRefreshComments(articleId: number) {
    const queryClient = useQueryClient()
    return () => queryClient.invalidateQueries({ queryKey: commentsKey(articleId) })
}

type CommentFormProps = {
    articleId: number
    /** Replies: the comment answered (a reply to a reply joins the same thread). */
    parentId?: number | null
    /** Edit: the comment changed (its text fills the box). */
    editing?: CommentReplyT
    placeholder: string
    autoFocus?: boolean
    onDone?: () => void
    onCancel?: () => void
}

/** The box to write a comment, a reply, or to change a comment. */
function CommentForm({ articleId, parentId = null, editing, placeholder, autoFocus, onDone, onCancel }: CommentFormProps) {
    const { t } = useTranslation("articles")
    const { token } = useAuth()
    const handleError = useApiErrorHandler()
    const refresh = useRefreshComments(articleId)
    const [text, setText] = useState<string>(editing?.body ?? "")

    const { mutate, isPending } = useMutation({
        mutationKey: ["article-comments", "save"],
        mutationFn: (body: string) => (editing ? editComment(editing.id, body, token) : addComment(articleId, body, parentId, token)),
        retry: 0,
        onSuccess: () => {
            setText("")
            void refresh()
            onDone?.()
        },
        onError: handleError,
    })

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault()
        const body = text.trim()
        if (!body || isPending) return
        mutate(body)
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <Textarea
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
                maxLength={COMMENT_MAX_LENGTH}
                rows={parentId || editing ? 2 : 3}
                dir="auto"
                autoFocus={autoFocus}
                disabled={isPending}
            />
            <div className="flex items-center justify-between gap-2">
                <span className="text-xs tabular-nums text-muted-foreground" dir="ltr">{text.length}/{COMMENT_MAX_LENGTH}</span>
                <div className="flex gap-2">
                    {onCancel && (
                        <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={isPending}>
                            {t("comment_cancel")}
                        </Button>
                    )}
                    <Button type="submit" size="sm" disabled={isPending || !text.trim()}>
                        {t(editing ? "comment_save" : parentId ? "comment_reply" : "comment_send")}
                    </Button>
                </div>
            </div>
        </form>
    )
}

type CommentItemProps = {
    articleId: number
    comment: CommentReplyT
    /** The reply box of this comment is open. */
    replying: boolean
    onReply: () => void
    onCloseReply: () => void
}

/** One comment or reply: author, time, text, and like / reply / edit / delete. */
function CommentItem({ articleId, comment, replying, onReply, onCloseReply }: CommentItemProps) {
    const { t, i18n } = useTranslation("articles")
    const { token, profile, isAdmin, isAuthenticated } = useAuth()
    const { openAuth } = useAuthModals()
    const handleError = useApiErrorHandler()
    const refresh = useRefreshComments(articleId)
    const [editing, setEditing] = useState<boolean>(false)
    const [confirmDelete, setConfirmDelete] = useState<boolean>(false)

    const isAuthor = !!profile && comment.author.id === profile.id
    const name = comment.author.full_name || comment.author.handle
    const edited = Date.parse(comment.updated_at) - Date.parse(comment.created_at) > EDITED_AFTER_MS

    const like = useMutation({
        mutationKey: ["article-comments", "like"],
        mutationFn: (value: boolean) => likeComment(comment.id, value, token),
        retry: 0,
        onSettled: () => void refresh(),
        onError: handleError,
    })
    // the click shows at once; the server's count comes with the reload
    const liked = like.isPending ? like.variables : comment.liked
    const likesCount = comment.likes_count + (like.isPending && like.variables !== comment.liked ? (like.variables ? 1 : -1) : 0)

    const remove = useMutation({
        mutationKey: ["article-comments", "delete"],
        mutationFn: () => deleteComment(comment.id, token),
        retry: 0,
        onSuccess: () => void refresh(),
        onError: handleError,
    })

    const toggleLike = (): void => {
        if (!isAuthenticated) return openAuth()
        if (!like.isPending) like.mutate(!comment.liked)
    }

    const reply = (): void => {
        if (!isAuthenticated) return openAuth()
        if (replying) onCloseReply()
        else onReply()
    }

    return (
        <div
            id={`comment-${comment.id}`}
            className={cn("flex scroll-mt-20 gap-2.5 rounded-md transition-shadow duration-500", remove.isPending && "opacity-50")}
        >
            <Link href={AppRoutes.profile({ domain: comment.author.handle })} className="shrink-0" aria-label={name}>
                <Avatar className="size-9">
                    <AvatarImage src={comment.author.avatar?.src || DEFAULT_AVATAR} alt="" className="object-cover" />
                    <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
                    <Link href={AppRoutes.profile({ domain: comment.author.handle })} className="font-semibold hover:underline" dir="auto">
                        {name}
                    </Link>
                    <time dateTime={comment.created_at} title={formatDateTime(comment.created_at, i18n.language)} className="text-xs text-muted-foreground">
                        {timeAgo(comment.created_at, i18n.language)}
                    </time>
                    {edited && <span className="text-xs text-muted-foreground">({t("comment_edited")})</span>}
                </div>

                {editing
                    ? <CommentForm
                        articleId={articleId}
                        editing={comment}
                        placeholder={t("comment_placeholder")}
                        autoFocus
                        onDone={() => setEditing(false)}
                        onCancel={() => setEditing(false)}
                    />
                    : <p className="whitespace-pre-wrap wrap-break-word text-sm" dir="auto">
                        {comment.reply_to && (
                            <Link href={AppRoutes.profile({ domain: comment.reply_to.handle })} className="me-1 font-medium text-primary hover:underline">
                                @{comment.reply_to.full_name || comment.reply_to.handle}
                            </Link>
                        )}
                        {comment.body}
                    </p>}

                {!editing && (
                    <div className="-ms-2 flex flex-wrap items-center gap-0.5">
                        {/* icon buttons: the label is the tooltip (title) and the accessible name */}
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className={cn("h-8 gap-1 px-2", liked && "text-red-600 hover:text-red-600")}
                            onClick={toggleLike}
                            aria-pressed={liked}
                            title={t(liked ? "comment_unlike" : "comment_like")}
                            aria-label={t(liked ? "comment_unlike" : "comment_like")}
                        >
                            {liked ? <RiHeart3Fill aria-hidden className="size-4" /> : <RiHeart3Line aria-hidden className="size-4" />}
                            {likesCount > 0 && <span className="tabular-nums">{likesCount}</span>}
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2"
                            onClick={reply}
                            aria-expanded={replying}
                            title={t("comment_reply")}
                            aria-label={t("comment_reply")}
                        >
                            <RiReplyLine aria-hidden className="size-4" />
                        </Button>
                        {isAuthor && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-8 px-2"
                                onClick={() => setEditing(true)}
                                title={t("comment_edit")}
                                aria-label={t("comment_edit")}
                            >
                                <RiEditLine aria-hidden className="size-4" />
                            </Button>
                        )}
                        {(isAuthor || isAdmin) && (
                            // the first click turns the button red ("Delete?"), the second deletes
                            <Button
                                type="button"
                                variant={confirmDelete ? "destructive" : "ghost"}
                                size="sm"
                                className={cn("h-8 px-2", !confirmDelete && "text-destructive hover:text-destructive")}
                                onClick={() => (confirmDelete ? remove.mutate() : setConfirmDelete(true))}
                                onBlur={() => setConfirmDelete(false)}
                                disabled={remove.isPending}
                                title={t(confirmDelete ? "comment_delete_confirm" : "comment_delete")}
                                aria-label={t(confirmDelete ? "comment_delete_confirm" : "comment_delete")}
                            >
                                <RiDeleteBinLine aria-hidden className="size-4" />
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

/** A top-level comment, its replies (indented) and the reply box. */
function CommentThread({ articleId, comment }: { articleId: number; comment: CommentT }) {
    const { t } = useTranslation("articles")
    // the comment (or reply) whose reply box is open
    const [replyingTo, setReplyingTo] = useState<CommentReplyT | null>(null)

    const item = (entry: CommentReplyT) => (
        <CommentItem
            key={entry.id}
            articleId={articleId}
            comment={entry}
            replying={replyingTo?.id === entry.id}
            onReply={() => setReplyingTo(entry)}
            onCloseReply={() => setReplyingTo(null)}
        />
    )

    return (
        <li className="flex flex-col gap-3">
            {item(comment)}
            {(comment.replies.length > 0 || replyingTo) && (
                <div className="ms-[46px] flex flex-col gap-3 border-s ps-3">
                    {comment.replies.map(item)}
                    {replyingTo && (
                        <CommentForm
                            articleId={articleId}
                            parentId={replyingTo.id}
                            placeholder={t("reply_placeholder", { name: replyingTo.author.full_name || replyingTo.author.handle })}
                            autoFocus
                            onDone={() => setReplyingTo(null)}
                            onCancel={() => setReplyingTo(null)}
                        />
                    )}
                </div>
            )}
        </li>
    )
}

/** The highlight of the comment a link points to (`#comment-12`). */
const HIGHLIGHT_CLASSES = ["ring-2", "ring-primary", "ring-offset-4", "ring-offset-card"]

/**
 * The comments of an article (under the rating card): newest or oldest first, "Show more" for the next page.
 * Everybody reads them; logged in users comment, reply and like; authors edit theirs, authors and admins delete.
 */
export function ArticleComments({ articleId }: { articleId: number }) {
    const { t } = useTranslation("articles")
    const { token, isAuthenticated } = useAuth()
    const { openAuth } = useAuthModals()
    const [order, setOrder] = useState<CommentsOrderT>("newest")

    const { data, isPending, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
        queryKey: [...commentsKey(articleId), order, token],
        queryFn: ({ pageParam, signal }) => fetchComments(articleId, order, pageParam, token, signal),
        initialPageParam: 1,
        getNextPageParam: (last, pages) => (pages.length * COMMENTS_PAGE_SIZE < last.count ? pages.length + 1 : undefined),
    })

    const comments = data?.pages.flatMap(page => page.items) ?? []
    const count = data?.pages[0]?.count ?? 0

    // A link to one comment (`#comment-12`, from a notification): scroll to it and highlight it for a moment
    const loaded = comments.length
    useEffect(() => {
        const focus = (): void => {
            const match = /^#comment-(\d+)$/.exec(window.location.hash)
            const element = match && document.getElementById(`comment-${match[1]}`)
            if (!element) return
            element.scrollIntoView({ behavior: "smooth", block: "center" })
            element.classList.add(...HIGHLIGHT_CLASSES)
            window.setTimeout(() => element.classList.remove(...HIGHLIGHT_CLASSES), 2500)
        }
        focus()
        window.addEventListener("hashchange", focus)
        return () => window.removeEventListener("hashchange", focus)
    }, [loaded])

    return (
        <Card className="flex flex-col gap-4 bg-card p-4 text-card-foreground" aria-labelledby="article-comments-title">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="article-comments-title" className="flex items-center gap-2 text-base font-semibold">
                    <RiChat3Line aria-hidden className="size-5" />
                    {t("comments_title")}
                    {count > 0 && <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">{count}</span>}
                </h2>
                <Select value={order} onValueChange={value => setOrder(value as CommentsOrderT)}>
                    <SelectTrigger className="h-8 w-auto gap-2 border border-solid border-input text-xs" aria-label={t("comments_order")}>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="newest">{t("comments_newest")}</SelectItem>
                        <SelectItem value="oldest">{t("comments_oldest")}</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {isAuthenticated
                ? <CommentForm articleId={articleId} placeholder={t("comment_placeholder")} />
                : <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted/60 p-3 text-sm">
                    <span>{t("comments_login")}</span>
                    <Button type="button" size="sm" onClick={openAuth}>{t("comments_login_button")}</Button>
                </div>}

            {isPending
                ? <div role="status" aria-busy="true" className="flex flex-col gap-4">
                    {[0, 1].map(i => (
                        <div key={i} className="flex gap-2.5">
                            <Skeleton className="size-9 rounded-full" />
                            <div className="flex flex-1 flex-col gap-2">
                                <Skeleton className="h-3.5 w-32" />
                                <Skeleton className="h-3.5 w-full" />
                            </div>
                        </div>
                    ))}
                </div>
                : isError
                    ? <div className="flex flex-col items-center gap-2 p-4 text-center">
                        <p className="text-sm text-muted-foreground">{t("comments_error")}</p>
                        <Button type="button" variant="secondary" size="sm" onClick={() => refetch()}>{t("try_again")}</Button>
                    </div>
                    : comments.length === 0
                        ? <p className="py-2 text-center text-sm text-muted-foreground">{t("comments_empty")}</p>
                        : <ul className="flex flex-col gap-5">
                            {comments.map(comment => <CommentThread key={comment.id} articleId={articleId} comment={comment} />)}
                        </ul>}

            {hasNextPage && (
                <Button type="button" variant="outline" className="self-center" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                    {t("comments_more")}
                </Button>
            )}
        </Card>
    )
}
