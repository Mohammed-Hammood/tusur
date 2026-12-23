"use client";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { Button } from "@/components/shared/shadcn-ui";
import { useModalBusy } from "@/components/shared/modal-shell";
import { RandomCharactersVerification } from "@/components/shared/random-characters-verification";
import type { TaskTypes } from "@/shared/types";
import { saveTask, type TasksResponse } from "../actions";

const CONFIRMATION_CHARACTERS = 5;

export type DeleteTaskFormPropsT = {
    onClose: () => void;
    task: TaskTypes;
    setActiveTask: (value: TaskTypes | null) => void;
    setTasks: (tasks: TaskTypes[]) => void;
    setPage: (page: number) => void;
    url: string;
};

/** Asks the visitor to confirm, then deletes the task. Texts live in progress-tracker.json. */
export function DeleteTaskForm({ onClose, task, setActiveTask, setTasks, setPage, url }: DeleteTaskFormPropsT): JSX.Element {
    const { t } = useTranslation("progress-tracker");
    const { token } = useAuth();
    const handleError = useApiErrorHandler();
    const [verified, setVerified] = useState<boolean>(false);

    const { mutate, isPending: loading } = useMutation({
        mutationKey: ["tasks", "delete"],
        mutationFn: () => saveTask(url, "DELETE", task, token),
        retry: 0,
        onSuccess: ({ tasks }: TasksResponse): void => {
            setTasks(tasks);
            setPage(1);
            setActiveTask(tasks.find((item) => item.active) ?? null);
            onClose();
        },
        onError: handleError,
    });

    // The modal shows its loader (centered, blocks the form) while the task is being deleted.
    useModalBusy(loading);

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        if (!verified || loading) return;

        mutate();
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-2">
            <p>{t("delete_task_question")}</p>
            <p className="wrap-break-word font-semibold" dir="auto">
                {task.title}
            </p>
            <RandomCharactersVerification
                charactersNumber={CONFIRMATION_CHARACTERS}
                reset
                onChange={({ verified }) => setVerified(verified)}
            />
            <Button type="submit" variant="destructive" disabled={!verified || loading} className="self-start">
                {t("delete")}
            </Button>
        </form>
    );
}
