"use client"
import { useTranslation } from "react-i18next";
import { useTaskTimer } from "@/components/progress-tracker/hooks";
import { StatusBadge } from "@/components/progress-tracker";
import { DateTimeElement } from "@/components/shared/elements";
import { Card } from "@/components/shared/shadcn-ui";
import { cn, getTime } from "@/shared/lib";
import { TaskTypes } from "@/shared/types";

interface Props {
    task: TaskTypes;
}

/** Read-only card of one task on the shared tracker page. */
export function TaskCard({ task }: Props) {
    const { t } = useTranslation();

    // Only the running task subscribes to the clock; the others just show their stored time.
    const time = getTime(useTaskTimer(task));

    return (
        <Card className={cn(
            "flex flex-col overflow-hidden bg-card transition-shadow hover:shadow-md text-card-foreground",
            task.active && "border-primary shadow-xs"
        )}>
            <div className="min-h-[38px] w-full wrap-break-word p-3 font-medium" style={{ color: task.color || undefined }}>
                {task.title}
            </div>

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
                <div className="select-none rounded-md bg-black px-2.5 py-1 font-mono text-white [direction:ltr]">
                    {time.allHours}:{time.minutes}:{time.seconds}
                </div>
                <div className="flex items-center gap-1">
                    <StatusBadge status={task.status} />
                </div>
            </div>
        </Card>
    )
}
