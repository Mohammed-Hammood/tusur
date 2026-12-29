"use client"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib"
import type { StatusTypes } from "@/shared/types"
import { STATUS_STYLES, StatusLabel } from "../status-badge"

const STATUSES: StatusTypes[] = ["Active", "Pending", "Completed", "Closed"]

type Props = {
    value: StatusTypes
    onChange: (status: StatusTypes) => void
    id?: string
    disabled?: boolean
}

/** The status of a tracker or a task, each option in the colors of its badge. The list opens above modals. */
export function StatusSelect({ value, onChange, id, disabled }: Props) {
    return (
        <Select value={value} onValueChange={(status) => onChange(status as StatusTypes)} disabled={disabled}>
            <SelectTrigger id={id}>
                <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[200] max-h-72">
                {STATUSES.map((item) => (
                    <SelectItem key={item} value={item}>
                        {/* same size for every status, icon and name centered both ways */}
                        <span className={cn("inline-flex h-7 min-w-28 items-center justify-center rounded-md border px-2.5 text-xs font-medium", STATUS_STYLES[item])}>
                            <StatusLabel status={item} />
                        </span>
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    )
}
