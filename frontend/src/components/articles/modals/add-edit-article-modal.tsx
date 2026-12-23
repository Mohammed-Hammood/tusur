"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { ArticleTypes } from "@/shared/types";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./add-edit-article-form").then((m) => m.AddEditArticleForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const AddEditArticleForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type AddEditArticleModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The article to edit. Without it the modal creates a new article. */
    article?: ArticleTypes | null;
    /** A new article starts with this title and markdown (e.g. sent from the markdown editor). */
    draft?: { title: string; content: string } | null;
};

/** Modal that adds an article, or edits `article` when it is given. */
export function AddEditArticleModal({ open, onClose, article, draft }: AddEditArticleModalPropsT): JSX.Element | null {
    const { t } = useTranslation("articles");

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell
                open
                onClose={onClose}
                title={t(article ? "article_edit_title" : "article_add_title")}
                size="2xl"
                expandable
            >
                {({ close, theme }) => (
                    <AddEditArticleForm article={article ?? undefined} draft={draft ?? undefined} onClose={close} theme={theme} />
                )}
            </ModalShell>
        </Suspense>
    );
}
