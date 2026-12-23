"use client";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { usePostsCache } from "@/components/posts";
import { useModalBusy } from "@/components/shared/modal-shell";
import { RandomCharactersVerification } from "@/components/shared/random-characters-verification";
import { Button } from "@/components/shared/shadcn-ui";
import { deletePost } from "../actions";
import type { PostTypes } from "@/shared/types";

const CONFIRMATION_CHARACTERS = 5;

export type DeletePostFormPropsT = {
    onClose: () => void;
    /** The post to delete. */
    post: PostTypes;
};

/** Asks the visitor to confirm, then deletes the post. Texts live in posts.json. */
export function DeletePostForm({ onClose, post }: DeletePostFormPropsT): JSX.Element {
    const { t } = useTranslation("posts");
    const { invalidatePosts } = usePostsCache();
    const { token } = useAuth();
    const handleError = useApiErrorHandler();
    const [verified, setVerified] = useState<boolean>(false);

    const { mutate, isPending: loading } = useMutation({
        mutationKey: ["posts", "delete"],
        mutationFn: () => deletePost(post.id, token),
        retry: 0,
        // The lists on screen reload; the cached lists of other filters are marked stale.
        onSuccess: (): void => {
            invalidatePosts();
            onClose();
        },
        onError: handleError,
    });

    // The modal shows its loader (centered, blocks the form) while the post is being deleted.
    useModalBusy(loading);

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        if (!verified || loading) return;

        mutate();
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-2">
            <p>{t("post_delete_question")}</p>
            <RandomCharactersVerification
                charactersNumber={CONFIRMATION_CHARACTERS}
                reset
                onChange={({ verified }) => setVerified(verified)}
            />
            <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="destructive" disabled={!verified || loading}>
                    {t("post_confirm")}
                </Button>
                <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
                    {t("post_cancel")}
                </Button>
            </div>
        </form>
    );
}
