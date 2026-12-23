"use client";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { Button } from "@/components/shared/shadcn-ui";
import { useModalBusy } from "@/components/shared/modal-shell";
import type { TaskTypes } from "@/shared/types";
import { saveTask, type TasksResponse } from "../actions";

export type TaskArchivedFormPropsT = {
    onClose: () => void;
    task: TaskTypes;
    setActiveTask: (task: TaskTypes | null) => void;
    setTasks: (tasks: TaskTypes[]) => void;
    setPage: (page: number) => void;
    /** True when the list of the archived tasks is shown. */
    archivedTasks: boolean;
    url: string;
};

/** Adds a task to the archive or takes it out of it, depending on the task's state. Texts live in progress-tracker.json. */
export function TaskArchivedForm({
    onClose,
    task,
    setActiveTask,
    setTasks,
    setPage,
    archivedTasks,
    url,
}: TaskArchivedFormPropsT): JSX.Element {
    const { t } = useTranslation("progress-tracker");
    const { token } = useAuth();
    const handleError = useApiErrorHandler();
    // The same form archives a task and restores it: "archive_task_question" / "unarchive_task_question" (progress-tracker.json).
    const prefix = task.archived ? "unarchive" : "archive";

    const { mutate, isPending: loading } = useMutation({
        mutationKey: ["tasks", "archive"],
        mutationFn: (updatedTask: TaskTypes) => saveTask(url, "PUT", updatedTask, token),
        retry: 0,
        onSuccess: ({ tasks }: TasksResponse): void => {
            const activeTask = tasks.find((item) => item.active);
            if (activeTask) setActiveTask(activeTask);
            setTasks(tasks);
            setPage(1);
            onClose();
        },
        onError: handleError,
    });

    // The modal shows its loader (centered, blocks the form) while the task is being saved.
    useModalBusy(loading);

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        if (loading) return;

        setActiveTask(null);
        const updatedTask: TaskTypes = {
            ...task,
            // A running task keeps the time it has counted until now.
            milliseconds: task.enabled ? Date.now() - new Date(task.start).getTime() : task.milliseconds,
            enabled: false,
            archived: !task.archived,
            active: false,
            end: new Date().toUTCString(),
        };
        mutate(updatedTask);
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-2">
            <p className="wrap-break-word font-semibold" dir="auto">
                {task.title}
            </p>
            <div className="flex flex-col gap-1">
                <p>{t(`${prefix}_task_question`)}</p>
                <p className="text-sm text-muted-foreground">{t(`${prefix}_task_note`)}</p>
            </div>
            <Button type="submit" disabled={loading} className="self-start">
                {t(task.archived ? "task_unarchive" : "task_archive")}
            </Button>
        </form>
    );
}
