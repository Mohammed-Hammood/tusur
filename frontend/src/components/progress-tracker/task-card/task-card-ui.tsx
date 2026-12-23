"use client"
import { useTranslation } from "react-i18next"
import { RiArchiveLine, RiDeleteBinLine, RiEditLine } from "react-icons/ri"
import { DateTimeElement } from "@/components/shared/elements"
import { Button, Card } from "@/components/shared/shadcn-ui"
import { StatusBadge } from "../status-badge"
import { useTaskTimer } from "@/components/progress-tracker/hooks"
import { cn, getTime } from "@/shared/lib";
import { TaskTypes } from "@/shared/types";

interface Props {
    activeTaskHandler: (task: TaskTypes) => void
    setEditTaskModal: (value: boolean) => void
    setDeleteTaskModal: (value: boolean) => void
    activeTask: TaskTypes | null
    setArchivedModal: (value: boolean) => void
    task: TaskTypes
    disabled: boolean
}

export function TaskCard({
    activeTaskHandler,
    setArchivedModal,
    setEditTaskModal,
    setDeleteTaskModal,
    activeTask,
    task,
    disabled
}: Props) {
    const { t } = useTranslation()

    // A running timer keeps its newest state in `activeTask`, the copy in the list can be older.
    const milliseconds = useTaskTimer(activeTask && activeTask.id === task.id ? activeTask : task, !disabled)

    const time = getTime(milliseconds)

    return (
        <Card className={cn(
            "flex flex-col overflow-hidden bg-card transition-shadow hover:shadow-md text-card-foreground",
            task.active && "border-primary shadow-xs"
        )}>
            <button
                type="button"
                onClick={() => activeTaskHandler(task)}
                className="min-h-[38px] w-full wrap-break-word p-3 text-start font-medium"
                // the color the user picked: a hex value, or a color name in older tasks ("darkblue")
                style={{ color: task.color || undefined }}
            >
                {task.title}
            </button>

            {task.note.trim().length > 0 && (
                <div className="whitespace-pre-wrap wrap-break-word bg-muted/60 px-3 py-1.5 text-sm">{task.note}</div>
            )}

            <div className="flex flex-col px-3 pt-2 text-xs text-muted-foreground">
                <div className="flex gap-1.5">
                    <span>{t("created_at")}:</span>
                    <DateTimeElement datetimeString={task.timestamp} />
                </div>
                {task.archived && (
                    <div className="flex gap-1.5">
                        <span>{t("archived_at")}:</span>
                        <DateTimeElement datetimeString={task.end} />
                    </div>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 p-3">
                <button
                    type="button"
                    onClick={() => activeTaskHandler(task)}
                    className="select-none rounded-md bg-black px-2.5 py-1 font-mono text-white [direction:ltr]"
                >
                    {time.allHours}:{time.minutes}:{time.seconds}
                </button>

                <div className="flex items-center gap-1">
                    <StatusBadge status={task.status} />

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className={cn("h-8 w-8", task.archived && "text-muted-foreground")}
                        title={t(task.archived ? "remove_from_archive" : "add_to_archive")}
                        aria-label={t(task.archived ? "remove_from_archive" : "add_to_archive")}
                        onClick={() => { activeTaskHandler(task); setArchivedModal(true) }}
                    >
                        <RiArchiveLine className="h-4 w-4" />
                    </Button>

                    {!task.archived && !disabled && <>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            title={`${t("delete")} "${task.title}"`}
                            aria-label={`${t("delete")} "${task.title}"`}
                            onClick={() => { activeTaskHandler(task); setDeleteTaskModal(true) }}
                        >
                            <RiDeleteBinLine className="h-4 w-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            title={`${t("edit")} "${task.title}"`}
                            aria-label={`${t("edit")} "${task.title}"`}
                            onClick={() => { activeTaskHandler(task); setEditTaskModal(true) }}
                        >
                            <RiEditLine className="h-4 w-4" />
                        </Button>
                    </>}
                </div>
            </div>
        </Card>
    )
}
