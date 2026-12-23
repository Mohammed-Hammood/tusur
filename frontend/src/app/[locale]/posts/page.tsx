'use client';
import { useState } from 'react';
import { useTranslation } from "react-i18next";
import { useAuth } from "@/components/shared/hooks";
import { PostsQuery } from "@/components/posts";
import {
    PostTemplate,
    PostsFilters,
    PostsListSkeleton,
    AddEditPostModal,
    DeletePostModal,
} from "@/components/posts";
import { ImageMagnifier } from "@/components/shared/images-magnifier";
import { LoginRequired } from "@/components/shared/login-required";
import { SocialShareModal } from "@/components/shared/modals";
import { Pagination } from "@/components/shared/pagination";
import { PathBar } from "@/components/shared/path-bar";
import { Button } from "@/components/shared/shadcn-ui";
import { ImageTypes, PostTypes, ShareLinkTypes } from "@/shared/types";
import { SideColumn, SideLayout } from "@/components/shared/side-card"

export default function PostsPage() {
    const { t } = useTranslation()
    const { isAuthenticated, profile } = useAuth()
    // react-query: every filter combination is cached, the previous list stays on screen while the next one loads.
    const { posts: queryset, posts_count, filters, isLoading, isFetching, isError, patchFilters, resetFilters, refetch, setPost } = PostsQuery();
    const [activeImage, setActiveImage] = useState<ImageTypes | null>(null);
    const [activeImagesQueryset, setActiveImagesQueryset] = useState<ImageTypes[] | null>(null);
    const [postDeleteModel, setPostDeleteModel] = useState<PostTypes | null>(null);
    const [postEditModel, setPostEditModel] = useState<PostTypes | null>(null);
    const [addPostModel, setAddPostModel] = useState<boolean>(false);
    const [shareLinkModal, setShareLinkModal] = useState<ShareLinkTypes | null>(null);
    const { limit, page } = filters;

    if (!profile || !isAuthenticated) return (<LoginRequired />);

    const pagination = (
        <Pagination
            page={page}
            setPage={(page: number) => patchFilters({ page })}
            limit={limit}
            totalCount={posts_count}
            queryset={queryset}
            disabled={isFetching}
        />
    );

    return (
        <>
            <main className="flex flex-col gap-2.5">
                <PathBar subPaths={[{ title: "posts", path: "" }]} />
                <SideLayout>
                    <SideColumn>
                        <PostsFilters
                            filters={filters}
                            onChange={patchFilters}
                            onReset={resetFilters}
                            postsCount={posts_count}
                            disabled={isFetching}
                            onAdd={() => setAddPostModel(true)}
                            showPostedBy={isAuthenticated}
                        />
                    </SideColumn>

                    <section className="mx-auto flex w-full max-w-[900px] flex-col gap-3 min-w-0 w-full">
                        {posts_count > limit && pagination}

                        {isLoading
                            ? <PostsListSkeleton count={Math.min(limit, 3)} />
                            : isError
                            ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card text-card-foreground p-8 text-center">
                                <p className="text-muted-foreground">{t("could_not_load_posts")}</p>
                                <Button variant="secondary" onClick={() => refetch()}>{t("try_again")}</Button>
                            </div>
                            : queryset.length === 0
                                ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card text-card-foreground p-8 text-center">
                                    <p className="text-muted-foreground">{t("no_posts_found")}</p>
                                    <Button variant="secondary" onClick={resetFilters}>{t("reset_filters")}</Button>
                                </div>
                                : <div className={`flex flex-col gap-3 transition-opacity ${isFetching ? "opacity-60" : ""}`} aria-busy={isFetching}>
                                    {queryset.map((post) => (
                                        <PostTemplate
                                            key={post.id}
                                            highlightedComment={0}
                                            post={post}
                                            setActiveImage={setActiveImage}
                                            setPostEditModel={setPostEditModel}
                                            isPostOwner={profile.id === post.user.id}
                                            setPostDeleteModel={setPostDeleteModel}
                                            setActiveImagesQueryset={setActiveImagesQueryset}
                                            visitor={profile}
                                            setShareLinkModal={setShareLinkModal}
                                            setPost={setPost}
                                        />
                                    ))}
                                </div>}

                        {!isLoading && posts_count > limit && queryset.length >= 5 && pagination}
                    </section>
                </SideLayout>
            </main>
            <ImageMagnifier
                queryset={activeImagesQueryset}
                activeImage={activeImage}
                setActiveImage={setActiveImage}
            />
            <SocialShareModal open={!!shareLinkModal} onClose={() => setShareLinkModal(null)} item={shareLinkModal} />
            <DeletePostModal open={!!postDeleteModel} onClose={() => setPostDeleteModel(null)} post={postDeleteModel} />
            <AddEditPostModal open={!!postEditModel} onClose={() => setPostEditModel(null)} post={postEditModel} />
            <AddEditPostModal open={addPostModel} onClose={() => setAddPostModel(false)} />
        </>
    );
}