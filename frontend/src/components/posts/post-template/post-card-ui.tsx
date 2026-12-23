"use client"
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from "react-i18next";
import {
    RiChat1Line,
    RiDeleteBinLine,
    RiEditLine,
    RiGlobalLine,
    RiGroupLine,
    RiImageLine,
    RiLockLine,
    RiShareLine,
    RiThumbDownFill,
    RiThumbDownLine,
    RiThumbUpFill,
    RiThumbUpLine,
} from "react-icons/ri";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { addComment, deleteComment, editComment, setReaction } from "../actions";
import { fetchPostComments, type PostCommentsResponse } from "../queries/posts-api";
import { DateTimeElement } from "@/components/shared/elements";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
    Badge,
    Button,
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    Skeleton,
    Textarea,
} from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib/cn";
import { ImageTypes, PostCommentTypes, PostReactionT, PostTypes, PostVisibilityT, ProfilePublicTypes, ProfileTypes, ShareLinkTypes } from "@/shared/types";
import { Endpoints } from "@/shared/constants";
import { AppRoutes } from "@/shared/routes";

type AuthorProps = { profile: ProfilePublicTypes; className?: string }

/** Avatar of a user, links to the user's page. */
function Author({ profile, className }: AuthorProps) {
    const name = `${profile.first_name} ${profile.last_name}`.trim()
    return (
        <Link href={AppRoutes.profile({ domain: profile.domain })} aria-label={name} className="shrink-0">
            <Avatar className={cn("h-10 w-10", className)}>
                <AvatarImage src={profile.image?.cdn} alt="" className="object-cover" />
                <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
            </Avatar>
        </Link>
    )
}

/** The icon of who can see a post, shown next to its date. */
const VISIBILITY_ICONS: Record<PostVisibilityT, typeof RiGlobalLine> = {
    public: RiGlobalLine,
    friends: RiGroupLine,
    private: RiLockLine,
}

/** An icon button of the post's action bar. */
const ACTION_BUTTON = "h-9 w-9 bg-transparent p-0"

type ReactionProps = {
    active: boolean
    count?: number
    label: string
    onClick: () => void
    icon: React.ReactNode
    activeIcon: React.ReactNode
    className?: string
}

/** Like / dislike button: filled icon (and primary colour) when the visitor has reacted. */
function Reaction({ active, count, label, onClick, icon, activeIcon, className }: ReactionProps) {
    return (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn("gap-1.5 bg-transparent", active && "text-primary", className)}
            aria-label={label}
            aria-pressed={active}
            title={label}
            onClick={onClick}
        >
            {active ? activeIcon : icon}
            {!!count && <span className="text-xs tabular-nums">{count}</span>}
        </Button>
    )
}

interface Props {
    post: PostTypes;
    setActiveImage: (image: ImageTypes | null) => void;
    setActiveImagesQueryset: (images: ImageTypes[] | null) => void;
    setPostEditModel: (post: PostTypes | null) => void;
    setPostDeleteModel: (post: PostTypes | null) => void;
    setShareLinkModal: (item: ShareLinkTypes | null) => void;
    visitor: ProfileTypes
    isPostOwner: boolean;
    highlightedComment: number;
    setPost: (post: PostTypes) => void;
}

/** Same empty list every render, so the effects that watch the comments do not run again and again. */
const NO_COMMENTS: PostCommentTypes[] = [];

export function PostTemplate(props: Props) {
    const { isPostOwner, post, setActiveImage, setActiveImagesQueryset, setPost, setPostDeleteModel, setPostEditModel, visitor, setShareLinkModal, highlightedComment } = props;
    const [commentsVisibility, setCommentsVisibility] = useState<boolean>(false);
    const [commentEdit, setCommentEdit] = useState<{ edit: boolean, comment: PostCommentTypes | null }>({ edit: false, comment: null });
    const [comment, setComment] = useState<string>("");
    const comments_url = Endpoints.postComments({ post_id: post.id });
    const { t } = useTranslation("posts");
    const { token } = useAuth();
    const queryClient = useQueryClient();
    const handleError = useApiErrorHandler();

    // The comments are loaded when they are opened (or when a notification points to one) and cached per post.
    const commentsQuery = useQuery({
        queryKey: [comments_url],
        queryFn: ctx => fetchPostComments({ ...ctx, token }),
        enabled: !!token && (commentsVisibility || highlightedComment > 0),
    });
    const comments = commentsQuery.data?.comments ?? NO_COMMENTS;
    const commentsCount = commentsQuery.data?.comments_count ?? post.comments_count;
    const commentsLoading = commentsQuery.isPending && commentsQuery.fetchStatus !== "idle";

    /** Changes the cached comments (the change shows up at once). Returns a function that puts the previous ones back. */
    const patchComments = (change: (list: PostCommentTypes[]) => PostCommentTypes[]): (() => void) => {
        const previous = queryClient.getQueryData<PostCommentsResponse>([comments_url]);
        if (previous) {
            const list = change(previous.comments);
            const next: PostCommentsResponse = {
                ...previous,
                comments: list,
                comments_count: previous.comments_count + (list.length - previous.comments.length),
            };
            queryClient.setQueryData([comments_url], next);
        }
        return () => queryClient.setQueryData([comments_url], previous);
    };

    // Likes and dislikes of the post and of its comments: shown at once, put back when the API refuses.
    const { mutate: react } = useMutation({
        mutationKey: ["posts", "reaction"],
        mutationFn: (vars: { url: string; reaction: PostReactionT; rollback: () => void }) => setReaction(vars, token),
        retry: 0,
        onError: (error, { rollback }) => {
            rollback();
            handleError(error);
        },
    });

    // Add, edit and delete of a comment: shown at once, the answer of the server replaces the optimistic one.
    const { mutate: commentMutation } = useMutation({
        mutationKey: ["posts", "comment"],
        mutationFn: async (vars: { action: "add" | "edit" | "delete"; comment: PostCommentTypes; rollback: () => void }) => {
            const { action, comment } = vars;
            if (action === "add") return addComment(post.id, comment.comment, token);
            if (action === "edit") return editComment(post.id, comment.id, comment.comment, token);
            await deleteComment(post.id, comment.id, token);
            return null;
        },
        retry: 0,
        onSuccess: (saved, { comment }) => {
            if (saved) patchComments(list => list.map(item => (item.id === comment.id ? saved : item)));
        },
        onError: (error, { rollback }) => {
            rollback();
            handleError(error);
        },
    });

    const commentsToggle = (): void => {
        setCommentsVisibility(true);
    }

    /** The counts after the visitor's reaction changes from `from` to `to`. */
    const withReaction = <T extends { likes: number; dislikes: number; my_reaction: PostReactionT }>(item: T, to: PostReactionT): T => {
        const from = item.my_reaction;
        return {
            ...item,
            my_reaction: to,
            likes: item.likes - (from === "like" ? 1 : 0) + (to === "like" ? 1 : 0),
            dislikes: item.dislikes - (from === "dislike" ? 1 : 0) + (to === "dislike" ? 1 : 0),
        };
    }
    /** Clicking the active reaction removes it, the other one replaces it. */
    const nextReaction = (current: PostReactionT, clicked: "like" | "dislike"): PostReactionT => current === clicked ? null : clicked;

    const postReactionToggle = (post: PostTypes, clicked: "like" | "dislike"): void => {
        const reaction = nextReaction(post.my_reaction, clicked);
        setPost(withReaction(post, reaction));
        react({ url: Endpoints.postReaction({ postId: post.id }), reaction, rollback: () => setPost(post) });
    }
    const commentReactionToggle = (comment: PostCommentTypes, clicked: "like" | "dislike"): void => {
        const reaction = nextReaction(comment.my_reaction, clicked);
        const rollback = patchComments(list => list.map(item => item.id === comment.id ? withReaction(item, reaction) : item));
        react({ url: Endpoints.postCommentReaction({ postId: post.id, commentId: comment.id }), reaction, rollback });
    }
    const commentAddHandler = (): void => {
        const text = comment.trim();
        if (!text) return;
        const now = new Date().toISOString();
        const newComment: PostCommentTypes = {
            // a temporary id (negative: never one of the server's), replaced by the saved comment
            id: -(post.comments_count + comments.length + 1),
            comment: text,
            timestamp: now,
            update: now,
            likes: 0,
            dislikes: 0,
            my_reaction: null,
            user: {
                id: visitor.id,
                profile: {
                    id: visitor.id,
                    image: visitor.image,
                    first_name: visitor.first_name,
                    last_name: visitor.last_name,
                    domain: visitor.domain,
                    user: visitor.user.id,
                    cover_position_y: visitor.cover_position_y,
                    background_image: visitor.background_image,
                    is_quote_visible: visitor.is_quote_visible,
                    quote_id: visitor.quote_id,
                },
            },
        }
        const rollback = patchComments(list => [...list, newComment]);
        setComment('');
        commentMutation({ action: "add", comment: newComment, rollback });
    }
    const commentDelete = (comment: PostCommentTypes): void => {
        const rollback = patchComments(list => list.filter(item => item.id !== comment.id));
        commentMutation({ action: "delete", comment, rollback });
    }
    const commentEditHandler = (): void => {
        const { comment } = commentEdit;
        if (comment && comment.comment.trim().length > 0) {
            setCommentEdit({ edit: false, comment: null });
            const rollback = patchComments(list => list.map(item => item.id === comment.id ? comment : item));
            commentMutation({ action: "edit", comment, rollback });
        }
    }
    useEffect(() => {
        const comment = document.getElementById(`comment_${highlightedComment}`) as HTMLDivElement;
        if (highlightedComment > 0 && comment) {
            comment.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    }, [highlightedComment, comments])
    const liked = post.my_reaction === "like"
    const disliked = post.my_reaction === "dislike"
    const openImages = () => { setActiveImagesQueryset(post.images); setActiveImage(post.images[0]) }
    const isLong = post.description.length > 100
    const commentsOpen = commentsVisibility || highlightedComment > 0
    const visibility = post.visibility ?? "public"
    const VisibilityIcon = VISIBILITY_ICONS[visibility] ?? RiGlobalLine

    return (
        <Card className="flex w-full flex-col overflow-hidden bg-card text-card-foreground">
            <CardHeader className="flex-row items-center gap-3 space-y-0 p-4 pb-2">
                <Author profile={post.user.profile} />
                <div className="flex min-w-0 flex-col">
                    <Link href={AppRoutes.profile({ domain: post.user.profile.domain })} className="truncate text-sm font-medium hover:underline">
                        {post.user.profile.first_name} {post.user.profile.last_name}
                    </Link>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Link href={AppRoutes.post({ post_id: post.id })} className="hover:underline">
                            <DateTimeElement datetimeString={post.timestamp} />
                        </Link>
                        <span aria-hidden>·</span>
                        <span
                            className="inline-flex items-center"
                            role="img"
                            aria-label={`${t("post_visibility")}: ${t(`visibility_badge_${visibility}`)}`}
                            title={`${t("post_visibility")}: ${t(`visibility_badge_${visibility}`)}`}
                        >
                            <VisibilityIcon aria-hidden className="h-3.5 w-3.5" />
                        </span>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-3 p-4 pt-2">
                {post.title && <CardTitle className="wrap-break-word text-lg leading-snug">{post.title}</CardTitle>}

                {post.images.length > 0 && (
                    <div className="relative overflow-hidden rounded-md bg-muted">
                        <img
                            src={post.images[0].cdn}
                            alt=""
                            loading="lazy"
                            onClick={openImages}
                            className="max-h-[400px] w-full cursor-zoom-in object-cover"
                        />
                        {post.images.length > 1 && (
                            <Badge
                                role="button"
                                tabIndex={0}
                                onClick={openImages}
                                onKeyDown={e => { if (e.key === "Enter") openImages() }}
                                aria-label={`${post.images.length} ${t("photos")}`}
                                className="absolute bottom-2 inset-e-2 cursor-zoom-in gap-1 bg-black/60 text-white hover:bg-black/80"
                            >
                                <RiImageLine aria-hidden /> {post.images.length}
                            </Badge>
                        )}
                    </div>
                )}

                {isLong ? (
                    <details className="text-sm">
                        <summary className="cursor-pointer select-none text-muted-foreground">{t("details")}…</summary>
                        <p className="mt-2 whitespace-pre-line wrap-break-word leading-relaxed">{post.description}</p>
                    </details>
                ) : (
                    <p className="whitespace-pre-line wrap-break-word text-sm leading-relaxed">{post.description}</p>
                )}

                {(post.likes > 0 || post.dislikes > 0 || commentsCount > 0) && (
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        {post.likes > 0 && <span className="inline-flex items-center gap-1"><RiThumbUpFill aria-hidden />{post.likes}</span>}
                        {post.dislikes > 0 && <span className="inline-flex items-center gap-1"><RiThumbDownFill aria-hidden />{post.dislikes}</span>}
                        {commentsCount > 0 && <span className="inline-flex items-center gap-1"><RiChat1Line aria-hidden />{commentsCount}</span>}
                    </div>
                )}
            </CardContent>

            {/* reactions at the start, the other actions at the end */}
            <div className="flex items-center justify-between gap-2 border-t px-2 py-1">
                <div className="flex items-center gap-1">
                    <Reaction
                        active={liked}
                        label={t("like")}
                        onClick={() => postReactionToggle(post, "like")}
                        icon={<RiThumbUpLine aria-hidden className="h-4 w-4" />}
                        activeIcon={<RiThumbUpFill aria-hidden className="h-4 w-4" />}
                        className={ACTION_BUTTON}
                    />
                    <Reaction
                        active={disliked}
                        label={t("dislike")}
                        onClick={() => postReactionToggle(post, "dislike")}
                        icon={<RiThumbDownLine aria-hidden className="h-4 w-4" />}
                        activeIcon={<RiThumbDownFill aria-hidden className="h-4 w-4" />}
                        className={ACTION_BUTTON}
                    />
                </div>
                <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="sm" className={ACTION_BUTTON} aria-label={t("comments")} title={t("comments")} onClick={commentsToggle}>
                        <RiChat1Line aria-hidden className="h-4 w-4" />
                    </Button>
                    {isPostOwner && <>
                        <Button type="button" variant="ghost" size="sm" className={ACTION_BUTTON} aria-label={t("edit")} title={t("edit")} onClick={() => setPostEditModel(post)}>
                            <RiEditLine aria-hidden className="h-4 w-4" />
                        </Button>
                        <Button type="button" variant="ghost" size="sm" className={ACTION_BUTTON} aria-label={t("delete")} title={t("delete")} onClick={() => setPostDeleteModel(post)}>
                            <RiDeleteBinLine aria-hidden className="h-4 w-4" />
                        </Button>
                    </>}
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className={ACTION_BUTTON}
                        aria-label={t("share")}
                        title={t("share")}
                        onClick={() => setShareLinkModal({
                            path: AppRoutes.post({ post_id: post.id }),
                            title: post.title || post.description.slice(0, 10),
                            image: post.images.length > 0 ? post.images[0].cdn : "",
                        })}
                    >
                        <RiShareLine aria-hidden className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {commentsOpen && (
                <div className="flex flex-col gap-3 border-t p-4">
                    {commentsLoading
                        ? <div className="flex flex-col gap-2" aria-busy="true">
                            <Skeleton className="h-20 w-full" />
                            <Skeleton className="h-8 w-1/3" />
                        </div>
                        : <div className="flex flex-col gap-2">
                            <Textarea
                                value={comment}
                                onChange={e => setComment(e.target.value)}
                                maxLength={1000}
                                placeholder={t("write_a_comment")}
                                aria-label={t("write_a_comment")}
                            />
                            <div className="flex gap-2">
                                <Button type="button" size="sm" onClick={commentAddHandler} disabled={!comment.trim()}>{t("comment")}</Button>
                                <Button type="button" size="sm" variant="secondary" onClick={() => setComment("")} disabled={!comment}>{t("cancel")}</Button>
                            </div>
                        </div>}

                    {comments.map(item => {
                        const isEditing = commentEdit.edit && commentEdit.comment?.id === item.id
                        const isOwner = item.user.id === visitor.id
                        // the author of the post can also remove comments under it
                        const canDelete = isOwner || isPostOwner
                        return (
                            <div
                                key={item.id}
                                id={`comment_${item.id}`}
                                className={cn(
                                    "flex gap-3 rounded-md p-2 transition-colors duration-1000",
                                    highlightedComment === item.id && "bg-accent ring-1 ring-primary/40",
                                )}
                            >
                                <Author profile={item.user.profile} className="h-8 w-8" />
                                <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
                                        <Link href={AppRoutes.profile({ domain: item.user.profile.domain })} className="font-medium hover:underline">
                                            {item.user.profile.first_name} {item.user.profile.last_name}
                                        </Link>
                                        <span className="text-xs text-muted-foreground"><DateTimeElement datetimeString={item.timestamp} /></span>
                                    </div>

                                    {isEditing && commentEdit.comment ? (
                                        <div className="flex flex-col gap-2">
                                            <Textarea
                                                value={commentEdit.comment.comment}
                                                onChange={e => setCommentEdit({ edit: true, comment: { ...item, comment: e.target.value } })}
                                                maxLength={1000}
                                                autoFocus
                                                aria-label={t("edit")}
                                            />
                                            <div className="flex gap-2">
                                                <Button type="button" size="sm" onClick={commentEditHandler}>{t("save")}</Button>
                                                <Button type="button" size="sm" variant="secondary" onClick={() => setCommentEdit({ edit: false, comment: null })}>{t("cancel")}</Button>
                                            </div>
                                        </div>
                                    ) : <>
                                        <p className="whitespace-pre-line wrap-break-word text-sm leading-relaxed">{item.comment}</p>
                                        <div className="-ms-2 flex items-center">
                                            <Reaction
                                                active={item.my_reaction === "like"}
                                                count={item.likes}
                                                label={t("like")}
                                                onClick={() => commentReactionToggle(item, "like")}
                                                icon={<RiThumbUpLine aria-hidden className="h-3.5 w-3.5" />}
                                                activeIcon={<RiThumbUpFill aria-hidden className="h-3.5 w-3.5" />}
                                                className="h-8 px-2"
                                            />
                                            <Reaction
                                                active={item.my_reaction === "dislike"}
                                                count={item.dislikes}
                                                label={t("dislike")}
                                                onClick={() => commentReactionToggle(item, "dislike")}
                                                icon={<RiThumbDownLine aria-hidden className="h-3.5 w-3.5" />}
                                                activeIcon={<RiThumbDownFill aria-hidden className="h-3.5 w-3.5" />}
                                                className="h-8 px-2"
                                            />
                                            {canDelete && (
                                                <Button type="button" variant="ghost" size="sm" className="h-8 bg-transparent px-2" aria-label={t("delete")} title={t("delete")} onClick={() => commentDelete(item)}>
                                                    <RiDeleteBinLine aria-hidden className="h-3.5 w-3.5" />
                                                </Button>
                                            )}
                                            {isOwner && <>
                                                <Button type="button" variant="ghost" size="sm" className="h-8 bg-transparent px-2" aria-label={t("edit")} title={t("edit")} onClick={() => setCommentEdit({ edit: true, comment: item })}>
                                                    <RiEditLine aria-hidden className="h-3.5 w-3.5" />
                                                </Button>
                                            </>}
                                        </div>
                                    </>}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </Card>
    );
}
