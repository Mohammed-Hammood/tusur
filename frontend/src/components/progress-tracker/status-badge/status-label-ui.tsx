"use client"
import { useTranslation } from "react-i18next"
import type { IconType } from "react-icons"
import { RiApps2Line, RiCheckboxCircleLine, RiCloseCircleLine, RiPlayCircleLine, RiTimeLine } from "react-icons/ri"
import { cn } from "@/shared/lib"
import type { StatusFilterTypes } from "@/shared/types"
import { trackerStatusKey } from "../lib"

/** The icon of each status of a tracker / task ("All": the filter). */
const STATUS_ICONS: Record<StatusFilterTypes, IconType> = {
    All: RiApps2Line,
    Active: RiPlayCircleLine,
    Pending: RiTimeLine,
    Completed: RiCheckboxCircleLine,
    Closed: RiCloseCircleLine,
}

/** The icon and the translated name of a status (badges, selects, lists). */
export function StatusLabel({ status, className }: { status: StatusFilterTypes; className?: string }) {
    const { t } = useTranslation("progress-tracker")
    // a status saved on the device may be unknown: its name is shown without an icon
    const Icon: IconType | undefined = STATUS_ICONS[status]
    return (
        <span className={cn("inline-flex items-center justify-center gap-1.5 leading-none", className)}>
            {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
            {t(trackerStatusKey(status))}
        </span>
    )
}
