"use client"
import { Badge } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib";
import { StatusLabel } from "./status-label-ui"
import { StatusFilterTypes } from "@/shared/types";

/** Colors of every tracker / task status (shared by badges and status buttons): soft tints, also in dark mode. */
export const STATUS_STYLES: Record<StatusFilterTypes, string> = {
    All: "border-transparent bg-primary text-primary-foreground",
    Active: "border-transparent bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
    Pending: "border-transparent bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
    Completed: "border-transparent bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200",
    Closed: "border-transparent bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200",
}

type Props = {
    status: StatusFilterTypes
    className?: string
}

export function StatusBadge({ status, className }: Props) {
    return (
        <Badge variant="outline" className={cn("justify-center capitalize leading-none", STATUS_STYLES[status], className)}>
            <StatusLabel status={status} />
        </Badge>
    )
}
