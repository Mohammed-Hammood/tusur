"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { TrackerTypes } from "@/shared/types";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither, nor chart.js).
const loadForm = () => import("./trackers-analytics-form").then((m) => m.TrackersAnalyticsForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const TrackersAnalyticsForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type TrackersAnalyticsModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** "alltrackers": the time of every tracker. "alltasks": the time of the tasks of `tracker`. */
    type: "alltasks" | "alltrackers";
    /** The tracker whose tasks are analysed (type "alltasks"). */
    tracker?: TrackerTypes | null;
};

/** Modal with the time spent on the trackers (or on the tasks of one tracker) for a period. */
export function TrackersAnalyticsModal({ open, onClose, type, tracker }: TrackersAnalyticsModalPropsT): JSX.Element | null {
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
            <ModalShell open onClose={onClose} title={t("analytics_title")} size="xl" expandable>
                {({ theme }) => <TrackersAnalyticsForm type={type} tracker={tracker ?? undefined} theme={theme} />}
            </ModalShell>
        </Suspense>
    );
}
