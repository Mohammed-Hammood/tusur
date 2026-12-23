"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { TimerValuesT } from "../hooks";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./add-edit-timer-form").then((m) => m.AddEditTimerForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const AddEditTimerForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type AddEditTimerModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The timer to edit. Without it the modal creates a new timer. */
    timer?: TimerValuesT | null;
    onSubmit: (values: TimerValuesT) => void;
};

/** Modal that adds a timer, or edits `timer` when it is given. */
export function AddEditTimerModal({ open, onClose, timer, onSubmit }: AddEditTimerModalPropsT): JSX.Element | null {
    const { t } = useTranslation("stopwatch");

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t(timer ? "timer_edit_title" : "timer_add_title")} size="sm">
                {({ close }) => <AddEditTimerForm timer={timer} onSubmit={onSubmit} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
