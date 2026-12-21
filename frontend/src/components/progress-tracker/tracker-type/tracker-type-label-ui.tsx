"use client"
import { useTranslation } from "react-i18next"
import type { IconType } from "react-icons"
import { RiApps2Line, RiBookOpenLine, RiBriefcaseLine, RiFocus3Line, RiFolderChartLine, RiGraduationCapLine, RiMedalLine, RiRepeatLine, RiTranslate2 } from "react-icons/ri"
import { cn } from "@/shared/lib"
import type { TrackerTypeFilterT } from "@/shared/types"
import { trackerTypeKey } from "../lib"

/** The icon of each type ("all": the filter). */
const TYPE_ICONS: Record<TrackerTypeFilterT, IconType> = {
    all: RiApps2Line,
    subject: RiBookOpenLine,
    goal: RiFocus3Line,
    language: RiTranslate2,
    skill: RiMedalLine,
    work: RiBriefcaseLine,
    project: RiFolderChartLine,
    habit: RiRepeatLine,
    course: RiGraduationCapLine,
}

/** The icon and the translated name of a tracker type (badges, selects, chips). */
export function TrackerTypeLabel({ type, className }: { type: TrackerTypeFilterT; className?: string }) {
    const { t } = useTranslation("progress-tracker")
    const Icon = TYPE_ICONS[type]
    return (
        <span className={cn("inline-flex items-center gap-1.5", className)}>
            <Icon className="size-4 shrink-0" aria-hidden />
            {t(trackerTypeKey(type))}
        </span>
    )
}
