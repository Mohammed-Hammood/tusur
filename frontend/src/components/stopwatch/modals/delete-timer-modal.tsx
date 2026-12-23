"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { TimerT } from "../hooks";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./delete-timer-form").then((m) => m.DeleteTimerForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const DeleteTimerForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type DeleteTimerModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The timer to delete. */
    timer: TimerT | null;
    /** Deletes the timer; called when the visitor confirms. */
    onDelete: (timer: TimerT) => void;
};

/** Modal that asks for a confirmation and deletes `timer`. */
export function DeleteTimerModal({ open, onClose, timer, onDelete }: DeleteTimerModalPropsT): JSX.Element | null {
    const { t } = useTranslation("stopwatch");

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open || !timer) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("timer_delete_title")} size="xs">
                {({ close }) => <DeleteTimerForm timer={timer} onDelete={onDelete} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
