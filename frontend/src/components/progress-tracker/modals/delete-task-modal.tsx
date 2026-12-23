"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { TaskTypes } from "@/shared/types";
import { useRetainedValue } from "../hooks/use-retained-value";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./delete-task-form").then((m) => m.DeleteTaskForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const DeleteTaskForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type DeleteTaskModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The task to delete. */
    task: TaskTypes | null;
    setActiveTask: (value: TaskTypes | null) => void;
    setTasks: (tasks: TaskTypes[]) => void;
    /** Goes to a page of the tasks list (the list returns to the first page after a deletion). */
    setPage: (page: number) => void;
    /** The tasks endpoint of the tracker. */
    url: string;
};

/** Modal that asks for a confirmation and deletes `task`. */
export function DeleteTaskModal({ open, onClose, task, ...formProps }: DeleteTaskModalPropsT): JSX.Element | null {
    const { t } = useTranslation("progress-tracker");
    // The page replaces the active task as soon as one is deleted: keep it until the closing animation is over.
    const shownTask = useRetainedValue(task, open);

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open || !shownTask) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("delete_task_title")} size="sm">
                {({ close }) => <DeleteTaskForm {...formProps} task={shownTask} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
