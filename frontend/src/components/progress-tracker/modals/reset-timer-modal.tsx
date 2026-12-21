"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./reset-timer-form").then((m) => m.ResetTimerForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const ResetTimerForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type ResetTimerModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** Sets the time of the active task back to zero. */
    reset: () => void;
};

/** Modal that asks for a confirmation and resets the time of the active task. */
export function ResetTimerModal({ open, onClose, reset }: ResetTimerModalPropsT): JSX.Element | null {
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
            <ModalShell open onClose={onClose} title={t("reset_time_title")} size="xs">
                {({ close }) => <ResetTimerForm reset={reset} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
