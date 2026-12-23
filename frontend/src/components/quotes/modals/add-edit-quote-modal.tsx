"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { QuoteTypes } from "@/shared/types";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./add-edit-quote-form").then((m) => m.AddEditQuoteForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const AddEditQuoteForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type AddEditQuoteModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The quote to edit. Without it the modal creates a new quote. */
    quote?: QuoteTypes | null;
};

/** Modal that adds a quote, or edits `quote` when it is given. */
export function AddEditQuoteModal({ open, onClose, quote }: AddEditQuoteModalPropsT): JSX.Element | null {
    const { t } = useTranslation("quotes");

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
                title={t(quote ? "quote_edit_title" : "quote_add_title")}
                size="md"
                expandable
            >
                {({ close, theme }) => <AddEditQuoteForm quote={quote ?? undefined} onClose={close} theme={theme} />}
            </ModalShell>
        </Suspense>
    );
}
