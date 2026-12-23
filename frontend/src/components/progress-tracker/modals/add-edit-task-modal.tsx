"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { TrackerTypes, TaskTypes } from "@/shared/types";
import { useRetainedValue } from "../hooks/use-retained-value";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./add-edit-task-form").then((m) => m.AddEditTaskForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const AddEditTaskForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type AddEditTaskModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The tracker the task belongs to. */
    tracker: TrackerTypes | null;
    /** The task to edit. Without it the modal creates a new task. */
    task?: TaskTypes | null;
    setActiveTask: (value: TaskTypes | null) => void;
    setTasks: (tasks: TaskTypes[]) => void;
    /** The tasks endpoint of the tracker. */
    url: string;
    /** The time a task has counted right now. */
    getTaskMilliseconds: (task: TaskTypes) => number;
};

/** Modal that adds a task to `tracker`, or edits `task` when it is given. */
export function AddEditTaskModal({ open, onClose, tracker, task, ...formProps }: AddEditTaskModalPropsT): JSX.Element | null {
    const { t } = useTranslation("progress-tracker");
    // The page clears the active task while the task is saved: keep it until the closing animation is over,
    // otherwise the title would switch from "edit" to "add" in the middle of it.
    const shownTask = useRetainedValue(task, open);

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open || !tracker) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell
                open
                onClose={onClose}
                title={t(shownTask ? "edit_task_title" : "add_task_title")}
                size="lg"
                expandable
            >
                {({ close }) => <AddEditTaskForm {...formProps} tracker={tracker} task={shownTask} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
