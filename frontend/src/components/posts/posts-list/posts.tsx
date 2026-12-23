"use client"
import { useState, type ReactNode } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useTranslation } from "react-i18next"
import { RiSettings3Line } from "react-icons/ri"
import { ProfilePostsQuery } from "../queries"
import { ImageMagnifier } from "@/components/shared/images-magnifier"
import { SocialShareModal } from "@/components/shared/modals"
import { Pagination } from "@/components/shared/pagination"
import { Button } from "@/components/shared/shadcn-ui"
import { PostsFilters } from "../filters"
import { PostTemplate, PostsListSkeleton } from "../post-template"
import { AddEditPostModal, DeletePostModal } from "../modals"
import { ImageTypes, PostTypes, ProfilePublicTypes, ProfileTypes, ShareLinkTypes } from "@/shared/types";
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"

interface Props {
    profile: ProfileTypes | ProfilePublicTypes
    visitor: ProfileTypes
    isProfileOwner: boolean
    /** Shown full width above the filters and the list (the profile card of the page). */
    header?: ReactNode
}

/**
 * Posts of a user (profile pages): optional header, then side filters next to the list of posts.
 * The list comes from react-query (cached per user + filters), so coming back to a filter you
 * already opened is instant and the previous list stays on screen while the next one loads.
 */
export function Posts({ profile, visitor, isProfileOwner, header }: Props) {
    const { t } = useTranslation("posts")
    const { t: tUsers } = useTranslation("users")
    const { posts, posts_count, filters, isLoading, isFetching, isError, patchFilters, resetFilters, refetch, setPost } = ProfilePostsQuery(profile.domain)
    const [activeImage, setActiveImage] = useState<ImageTypes | null>(null)
    const [activeImagesQueryset, setActiveImagesQueryset] = useState<ImageTypes[] | null>(null)
    const [postDeleteModel, setPostDeleteModel] = useState<PostTypes | null>(null)
    const [postEditModel, setPostEditModel] = useState<PostTypes | null>(null)
    const [addPostModel, setAddPostModel] = useState(false)
    const [shareLinkModal, setShareLinkModal] = useState<ShareLinkTypes | null>(null)
    const { page, limit } = filters
    const highlightedComment = parseInt(useSearchParams().get("comment") ?? "0") || 0

    const pagination = (
        <Pagination
            queryset={posts}
            totalCount={posts_count}
            page={page}
            limit={limit}
            setPage={(page: number) => patchFilters({ page })}
            disabled={isFetching}
        />
    )

    return (<>
        <div className="flex w-full flex-col gap-3">
            {header}

            <SideLayout>
                <SideColumn>
                    <PostsFilters
                        filters={filters}
                        onChange={patchFilters}
                        onReset={resetFilters}
                        postsCount={posts_count}
                        disabled={isFetching}
                        onAdd={isProfileOwner ? () => setAddPostModel(true) : undefined}
                        actions={isProfileOwner ? (
                            // names, address, email, password, deletion: the settings page
                            <Button asChild variant="outline" className="gap-2">
                                <Link href={AppRoutes.profileSettings}>
                                    <RiSettings3Line aria-hidden /> {tUsers("profile_settings")}
                                </Link>
                            </Button>
                        ) : undefined}
                    />
                </SideColumn>

                <section className="mx-auto flex w-full min-w-0 max-w-[900px] flex-col gap-3">
                    {posts_count > limit && pagination}

                    {isLoading
                        ? <PostsListSkeleton count={Math.min(limit, 3)} />
                        : isError
                            ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card text-card-foreground p-8 text-center">
                                <p className="text-muted-foreground">{t("could_not_load_posts")}</p>
                                <Button variant="secondary" onClick={() => refetch()}>{t("try_again")}</Button>
                            </div>
                            : posts.length === 0
                                ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card text-card-foreground p-8 text-center">
                                    <p className="text-muted-foreground">{t("no_posts_found")}</p>
                                    <Button variant="secondary" onClick={resetFilters}>{t("reset_filters")}</Button>
                                </div>
                                : <div className={`flex flex-col gap-3 transition-opacity ${isFetching ? "opacity-60" : ""}`} aria-busy={isFetching}>
                                    {posts.map(post => (
                                        <PostTemplate
                                            key={post.id}
                                            post={post}
                                            setActiveImage={setActiveImage}
                                            setPostEditModel={setPostEditModel}
                                            isPostOwner={post.user.profile.id === visitor.id} // only the owner can edit / delete the post
                                            setPostDeleteModel={setPostDeleteModel}
                                            setActiveImagesQueryset={setActiveImagesQueryset}
                                            visitor={visitor} // always the profile of the authenticated user
                                            setShareLinkModal={setShareLinkModal}
                                            setPost={setPost}
                                            highlightedComment={highlightedComment}
                                        />
                                    ))}
                                </div>}

                    {!isLoading && posts_count > limit && posts.length >= 5 && pagination}
                </section>
            </SideLayout>
        </div>
        <SocialShareModal open={!!shareLinkModal} onClose={() => setShareLinkModal(null)} item={shareLinkModal} />
        <DeletePostModal open={!!postDeleteModel} onClose={() => setPostDeleteModel(null)} post={postDeleteModel} />
        <AddEditPostModal open={!!postEditModel} onClose={() => setPostEditModel(null)} post={postEditModel} />
        <AddEditPostModal open={addPostModel} onClose={() => setAddPostModel(false)} />
        <ImageMagnifier
            queryset={activeImagesQueryset}
            activeImage={activeImage}
            setActiveImage={setActiveImage}
        />
    </>)
}