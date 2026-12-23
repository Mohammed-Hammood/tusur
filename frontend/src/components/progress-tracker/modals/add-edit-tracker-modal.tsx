"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { TrackersFiltersTypes, TrackerTypes } from "@/shared/types";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./add-edit-tracker-form").then((m) => m.AddEditTrackerForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const AddEditTrackerForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type AddEditTrackerModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The tracker to edit. Without it the modal creates a new tracker. */
    tracker?: TrackerTypes | null;
    /** Detail page: receives the tracker after it is saved. */
    setTracker?: (value: TrackerTypes | null) => void;
    /** Open the new tracker's page after it is created. */
    redirect?: boolean;
    /** List page: the filters in use, the saved tracker is returned in that list. */
    filters?: TrackersFiltersTypes;
    /** The categories of the quotes (passed by the route: the quotes app owns the list). */
    quoteCategories: readonly string[];
};

/** Modal that adds a tracker, or edits `tracker` when it is given. */
export function AddEditTrackerModal({ open, onClose, tracker, ...formProps }: AddEditTrackerModalPropsT): JSX.Element | null {
    const { t } = useTranslation("progress-tracker");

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
                title={t(tracker ? "tracker_edit_title" : "tracker_add_title")}
                size="lg"
                expandable
            >
                {({ close, theme }) => (
                    <AddEditTrackerForm {...formProps} tracker={tracker ?? undefined} onClose={close} theme={theme} />
                )}
            </ModalShell>
        </Suspense>
    );
}
