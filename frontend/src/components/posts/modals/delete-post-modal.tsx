"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { PostTypes } from "@/shared/types";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./delete-post-form").then((m) => m.DeletePostForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const DeletePostForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type DeletePostModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The post to delete. */
    post: PostTypes | null;
};

/** Modal that asks for a confirmation and deletes `post`. */
export function DeletePostModal({ open, onClose, post }: DeletePostModalPropsT): JSX.Element | null {
    const { t } = useTranslation("posts");

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open || !post) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("post_delete_title")} size="sm">
                {({ close }) => <DeletePostForm post={post} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
