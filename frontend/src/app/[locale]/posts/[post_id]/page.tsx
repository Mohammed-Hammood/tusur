"use client"
import { useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useAuth } from "@/components/shared/hooks";
import { PostQuery, usePostsCache } from "@/components/posts";
import { PostTemplate, PostsListSkeleton, AddEditPostModal, DeletePostModal } from "@/components/posts";
import { ImageMagnifier } from "@/components/shared/images-magnifier";
import { LoginRequired } from "@/components/shared/login-required";
import { SocialShareModal } from "@/components/shared/modals";
import { PathBar } from "@/components/shared/path-bar";
import { ImageTypes, PostTypes, ShareLinkTypes } from "@/shared/types";
import { AppRoutes } from "@/shared/routes";

export default function PostDetail() {
    const { isLoading: loadingAuthentication, profile, isAuthenticated } = useAuth()
    const { post_id } = useParams()
    // /posts/12?comment=34 highlights the comment 34
    const highlightedComment = parseInt(useSearchParams().get("comment") ?? "0") || 0
    // react-query: the post is cached, and likes / edits update every cached list too.
    const { post } = PostQuery(String(post_id))
    const { updatePost } = usePostsCache()
    const [shareLinkModal, setShareLinkModal] = useState<ShareLinkTypes | null>(null)
    const [activeImage, setActiveImage] = useState<ImageTypes | null>(null);
    const [activeImagesQueryset, setActiveImagesQueryset] = useState<ImageTypes[] | null>(null);
    const [postDeleteModel, setPostDeleteModel] = useState<PostTypes | null>(null);
    const [postEditModel, setPostEditModel] = useState<PostTypes | null>(null);
    const isPostOwner: boolean = post && profile && profile.user.id === post.user.id ? true : false;

    if (!isAuthenticated || loadingAuthentication) return (<LoginRequired loaderBgColor='transparent' />);

    return (<>
        <main className="mx-auto flex w-full max-w-[900px] flex-col gap-2.5">
            <PathBar
                subPaths={[
                    { title: "posts", path: AppRoutes.posts },
                    { title: post?.title || post?.description.slice(0, 5) || '', path: AppRoutes.post({ post_id: post?.id || 0 }) },
                ]}
            />

            {profile && post
                ? <PostTemplate
                    post={post}
                    setActiveImage={setActiveImage}
                    setPostEditModel={setPostEditModel}
                    isPostOwner={isPostOwner}
                    setPostDeleteModel={setPostDeleteModel}
                    setActiveImagesQueryset={setActiveImagesQueryset}
                    visitor={profile}
                    setShareLinkModal={setShareLinkModal}
                    setPost={updatePost}
                    highlightedComment={highlightedComment}
                />
                : <PostsListSkeleton count={1} />}
        </main>
        <DeletePostModal open={!!postDeleteModel} onClose={() => setPostDeleteModel(null)} post={postDeleteModel} />
        <AddEditPostModal open={!!postEditModel} onClose={() => setPostEditModel(null)} post={postEditModel} />
        <SocialShareModal open={!!shareLinkModal} onClose={() => setShareLinkModal(null)} item={shareLinkModal} />
        <ImageMagnifier
            queryset={activeImagesQueryset}
            activeImage={activeImage}
            setActiveImage={setActiveImage}
        />
    </>);
}