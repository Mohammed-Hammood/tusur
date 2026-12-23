"use client"
import Link from "next/link"
import { useEffect } from "react"
import { useTranslation } from "react-i18next"
import { RiArrowRightSLine } from "react-icons/ri"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { cn } from "@/shared/lib"
import { AppRoutes } from "@/shared/routes"
import { useLearningProgress } from "../hooks/use-learning-progress"
import { useLearningPathsStore } from "../store/learning-paths-store"
import { FIELD_ICONS } from "../lib/field-icons"
import type { FieldId } from "../lib/fields"
import { learningMapOf, MAPPED_FIELD_IDS, mapProgress } from "../lib/learning-maps"

/** The learning maps (catalogue home and map pages): one link per mapped field, with the steps already done on this device. */
export function LearningMapsCard({ current }: { current?: FieldId } = {}) {
    const { t } = useTranslation("technologies")
    const { learned, ready } = useLearningProgress()
    // the choices made on each map: a "learn all" step only asks for what fits them
    const picks = useLearningPathsStore((state) => state.picks)
    useEffect(() => {
        useLearningPathsStore.getState().load()
    }, [])
    const title = t("learning_maps_title")

    return (
        <CollapsibleSideCard title={title} label={title} headingAs="h2" className="gap-2">
            <p className="text-sm text-muted-foreground">{t("map_open_text")}</p>
            <ul className="flex flex-col gap-1">
                {MAPPED_FIELD_IDS.map((field) => {
                    const Icon = FIELD_ICONS[field]
                    const name = t(`field_${field}`)
                    const { done, total } = mapProgress(learningMapOf(field), learned, picks[field])
                    return (
                        <li key={field}>
                            <Link
                                href={AppRoutes.technologies_field_map(field)}
                                title={t("learning_map_title", { field: name })}
                                aria-current={field === current ? "page" : undefined}
                                className={cn(
                                    "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-highlight/10 hover:text-highlight",
                                    field === current && "bg-highlight/10 font-semibold text-highlight",
                                )}
                            >
                                {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
                                <span className="flex-1">{t("learning_map_title", { field: name })}</span>
                                {ready && done > 0 && (
                                    <span className="text-xs tabular-nums text-muted-foreground" title={t("map_progress", { done, total })}>
                                        {done} / {total}
                                    </span>
                                )}
                                <RiArrowRightSLine aria-hidden className="size-4 shrink-0 rtl:-scale-x-100" />
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </CollapsibleSideCard>
    )
}
