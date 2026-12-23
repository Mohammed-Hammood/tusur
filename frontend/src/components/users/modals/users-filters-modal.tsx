"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { UsersFiltersTypes } from "@/shared/types";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./users-filters-form").then((m) => m.UsersFiltersForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const UsersFiltersForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={120} /> });

export type UsersFiltersModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The filters in use. */
    filters: UsersFiltersTypes;
    /** Receives the new filters (the list goes back to its first page). */
    setFilters: (filters: UsersFiltersTypes) => void;
    resetFilters: () => void;
};

/** Modal with the filters of a list of users: order, how many users a page shows and a search by name. */
export function UsersFiltersModal({ open, onClose, ...formProps }: UsersFiltersModalPropsT): JSX.Element | null {
    const { t } = useTranslation("users");

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("filters_title")} size="sm">
                {({ close }) => <UsersFiltersForm {...formProps} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
