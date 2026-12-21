"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./pagination-form").then((m) => m.PaginationForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const PaginationForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type PaginationModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The page that is shown now. */
    page: number;
    /** How many pages there are. */
    totalPages: number;
    /** Goes to the page the visitor chose. */
    setPage: (page: number) => void;
};

/** Modal where the visitor types the number of the page to go to. Texts live in common.json. */
export function PaginationModal({ open, onClose, ...formProps }: PaginationModalPropsT): JSX.Element | null {
    const { t } = useTranslation("common");

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("pagination_move_to_page")} size="xs">
                {({ close }) => <PaginationForm {...formProps} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
