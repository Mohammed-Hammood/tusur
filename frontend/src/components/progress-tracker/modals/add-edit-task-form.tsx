"use client";
import { useMemo, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import {
    Alert,
    AlertDescription,
    Button,
    Input,
    Label,
    Textarea,
} from "@/components/shared/shadcn-ui";
import { useModalBusy } from "@/components/shared/modal-shell";
import { DurationInput } from "@/components/shared/duration-input";
import { ColorSelect } from "@/components/shared/color-select";
import type { TrackerTypes, TaskTypes } from "@/shared/types";
import { saveTask, type TasksResponse } from "../actions";
import { fetchTasksTitles } from "../queries/trackers-api";
import { StatusSelect } from "../status-select";

const TITLE_MAX_LENGTH = 100;
const NOTE_MAX_LENGTH = 1000;
const ADMIN_NOTE_MAX_LENGTH = 5000;

export type AddEditTaskFormPropsT = {
    onClose: () => void;
    setActiveTask: (value: TaskTypes | null) => void;
    setTasks: (tasks: TaskTypes[]) => void;
    /** The task to edit. Without it the form creates a new task. */
    task?: TaskTypes;
    tracker: TrackerTypes;
    /** The tasks endpoint of the tracker. */
    url: string;
    getTaskMilliseconds: (task: TaskTypes) => number;
};

type TaskFormErrorT = {
    key: "task_error_title" | "task_error_note" | "task_error_time";
    max?: number;
};


/** Add a task or edit an existing one. Texts live in progress-tracker.json. */
export function AddEditTaskForm({
    onClose,
    setActiveTask,
    setTasks,
    task,
    tracker,
    url,
    getTaskMilliseconds,
}: AddEditTaskFormPropsT): JSX.Element {
    const { t } = useTranslation("progress-tracker");
    const { isAdmin, token } = useAuth();
    const handleError = useApiErrorHandler();


    const [title, setTitle] = useState<string>(task?.title ?? "");
    const [note, setNote] = useState<string>(task?.note ?? "");
    const [color, setColor] = useState<string>(task?.color ?? "#000000");
    const [status, setStatus] = useState<TaskTypes["status"]>(task?.status ?? "Active");
    // the time of the task when the form opens (a running task: the time it has reached)
    const [duration, setDuration] = useState<number>(() => (task ? getTaskMilliseconds(task) : 0));
    const [error, setError] = useState<TaskFormErrorT | null>(null);

    const noteMaxLength = isAdmin ? ADMIN_NOTE_MAX_LENGTH : NOTE_MAX_LENGTH;

    // The titles of the tracker's tasks, offered while the visitor types. Quiet: it does not block the form
    // and a failure only means there are no suggestions.
    const { data: titlesData } = useQuery({
        queryKey: ["progress-tracker", "tasks-titles", tracker.id],
        queryFn: () => fetchTasksTitles(tracker.id, token),
        retry: 0,
    });
    const tasksTitles = titlesData?.tasks_titles;

    const titleSuggestions = useMemo(() => {
        const query = title.trim().toLowerCase();
        return tasksTitles?.filter((item) => item.toLowerCase().includes(query)) ?? [];
    }, [tasksTitles, title]);

    const { mutate, isPending: loading } = useMutation({
        mutationKey: ["tasks", "save"],
        mutationFn: (data: TaskTypes) => saveTask(url, task ? "PUT" : "POST", data, token),
        retry: 0,
        onSuccess: ({ tasks }: TasksResponse): void => {
            setTasks(tasks);
            const activeTask = tasks.find((item) => item.active);
            if (activeTask) setActiveTask(activeTask);
            onClose();
        },
        onError: handleError,
    });

    // The modal shows its loader (centered, blocks the form) while the task is being saved.
    useModalBusy(loading);

    const validate = (): TaskFormErrorT | null => {
        const trimmedTitle = title.trim();
        if (trimmedTitle.length === 0 || trimmedTitle.length > TITLE_MAX_LENGTH) {
            return { key: "task_error_title", max: TITLE_MAX_LENGTH };
        }
        if (note.trim().length > noteMaxLength) return { key: "task_error_note", max: noteMaxLength };
        if (!Number.isFinite(duration) || duration < 0) return { key: "task_error_time" };
        return null;
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        if (loading) return;

        const validationError = validate();
        setError(validationError);
        if (validationError) return;

        const data: TaskTypes = {
            id: task?.id ?? 0,
            color,
            title: title.trim(),
            start: task?.start ?? new Date().toUTCString(),
            update: "",
            timestamp: "",
            archived: false,
            tracker: tracker.id,
            note: note.trim(),
            status,
            end: new Date().toUTCString(),
            enabled: false,
            active: true,
            milliseconds: duration,
        };

        mutate(data);
        setActiveTask(null);
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-2" noValidate>
            {error && (
                <Alert variant="destructive" role="alert">
                    <AlertDescription>{t(error.key, { max: error.max })}</AlertDescription>
                </Alert>
            )}

            <div className="group/title relative flex flex-col gap-1.5">
                <Label htmlFor="task-title">
                    {t("task_title")} <span className="text-destructive">*</span>
                </Label>
                <Input
                    id="task-title"
                    required
                    maxLength={TITLE_MAX_LENGTH}
                    placeholder={t("task_title")}
                    autoComplete="off"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />
                {titleSuggestions.length > 0 && (
                    <ul className="absolute top-full z-10 hidden max-h-[200px] w-full max-w-[300px] flex-col overflow-y-auto rounded-md border bg-popover text-popover-foreground shadow-lg group-focus-within/title:flex">
                        {titleSuggestions.map((item) => (
                            <li key={item}>
                                <button
                                    type="button"
                                    // onMouseDown keeps the input focused, so the list doesn't close before the click lands.
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => setTitle(item)}
                                    className="w-full break-all p-1.5 text-start hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground focus:outline-hidden"
                                >
                                    {item}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="task-note">{t("task_note")}</Label>
                <Textarea
                    id="task-note"
                    rows={4}
                    value={note}
                    maxLength={noteMaxLength}
                    placeholder={t("task_note")}
                    onChange={(e) => setNote(e.target.value)}
                />
                <span className="text-xs text-muted-foreground" dir="ltr">
                    {note.length}/{noteMaxLength}
                </span>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="task-color">{t("task_font_color")}</Label>
                {/* older tasks keep their color name ("darkblue"): the select shows it as "Custom" */}
                <ColorSelect id="task-color" value={color} onChange={setColor} />
            </div>

            <div className="flex flex-col gap-1.5">
                <Label>{t("task_time")}</Label>
                <DurationInput value={duration} onChange={setDuration} />
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="task-status">{t("task_status")}</Label>
                <StatusSelect id="task-status" value={status === "All" ? "Active" : status} onChange={setStatus} />
            </div>

            <Button type="submit" disabled={loading} className="self-start">
                {t("task_save")}
            </Button>
        </form>
    );
}
