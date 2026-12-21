"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { TrackerTypes } from "@/shared/types";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./share-tracker-form").then((m) => m.ShareTrackerForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own (see delete-tracker-modal).
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const ShareTrackerForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type ShareTrackerModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The tracker whose share links are managed. */
    tracker: TrackerTypes | null;
};

/** Modal where the owner creates, copies and deletes the secret links of `tracker`. */
export function ShareTrackerModal({ open, onClose, tracker }: ShareTrackerModalPropsT): JSX.Element | null {
    const { t } = useTranslation("progress-tracker");

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open || !tracker) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide <Suspense>.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("share_tracker")} size="md">
                {() => <ShareTrackerForm tracker={tracker} />}
            </ModalShell>
        </Suspense>
    );
}
