"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { TrackersFiltersTypes, TrackerTypes } from "@/shared/types";
import { useRetainedValue } from "../hooks/use-retained-value";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./delete-tracker-form").then((m) => m.DeleteTrackerForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const DeleteTrackerForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type DeleteTrackerModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The tracker to delete. */
    tracker: TrackerTypes | null;
    /** Detail page: clears the tracker that is open. */
    setTracker?: (value: TrackerTypes | null) => void;
    /** List page: the filters in use, so the list goes back to its first page. */
    filters?: TrackersFiltersTypes;
    setFilters?: (filters: TrackersFiltersTypes) => void;
};

/** Modal that asks for a confirmation and deletes `tracker`. */
export function DeleteTrackerModal({ open, onClose, tracker, ...formProps }: DeleteTrackerModalPropsT): JSX.Element | null {
    const { t } = useTranslation("progress-tracker");
    // The page clears the tracker as soon as it is deleted: keep it until the closing animation is over.
    const shownTracker = useRetainedValue(tracker, open);

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open || !shownTracker) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("delete_tracker_title")} size="sm">
                {({ close }) => <DeleteTrackerForm {...formProps} tracker={shownTracker} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
