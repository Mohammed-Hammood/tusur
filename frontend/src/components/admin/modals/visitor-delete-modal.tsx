"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { VisitorsFiltersTypes } from "@/shared/types";
import type { AdminVisitorT } from "../queries/visitors-api";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./visitor-delete-form").then((m) => m.VisitorDeleteForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const VisitorDeleteForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type VisitorDeleteModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The visitor to delete. */
    visitor: AdminVisitorT | null;
    /** Called after the visitor is deleted (the page reloads its list). */
    onDelete: () => void;
    /** The filters in use, sent with the request. */
    filters: VisitorsFiltersTypes;
};

/** Modal that asks for a confirmation and deletes `visitor`. */
export function VisitorDeleteModal({ open, onClose, visitor, ...formProps }: VisitorDeleteModalPropsT): JSX.Element | null {
    const { t } = useTranslation("admin");

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open || !visitor) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("visitor_delete_title")} size="sm">
                {({ close }) => <VisitorDeleteForm {...formProps} visitor={visitor} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
