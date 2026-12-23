"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiMapLine, RiRestartLine } from "react-icons/ri"
import { PathBar } from "@/components/shared/path-bar"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import { useLearningPath } from "../hooks/use-learning-path"
import { useLearningProgress } from "../hooks/use-learning-progress"
import type { FieldId } from "../lib/fields"
import { stageView } from "../lib/learning-paths"
import { learningMapOf, mapItemIds, mapProgress } from "../lib/learning-maps"
import { PageSideCard } from "../side/page-side-card-ui"
import { LearningMapsCard } from "./learning-maps-card-ui"
import { MapExportCard } from "./map-export-card-ui"
import { MapStage } from "./map-stage-ui"
import { PathSummary } from "./path-summary-ui"

const EMPTY: ReadonlySet<string> = new Set()

/** The step-by-step learning map of one field, at /technologies/field/<id>/map, with progress saved on the device. */
export function LearningMapPage({ field }: { field: FieldId }) {
    const { t } = useTranslation("technologies")
    const { learned, ready, toggleLearned, forget } = useLearningProgress()
    const stages = learningMapOf(field)
    const { picks, choose, reset: resetPath } = useLearningPath(field, stages)
    const fieldTitle = t(`field_${field}`)
    const title = t("learning_map_title", { field: fieldTitle })
    const { done, total } = mapProgress(stages, ready ? learned : EMPTY, picks)
    const percent = total === 0 ? 0 : Math.round((done / total) * 100)
    const anyLearned = ready && mapItemIds(stages).some((id) => learned.has(id))

    const reset = () => {
        if (window.confirm(t("map_reset_confirm"))) forget(mapItemIds(stages))
    }

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: fieldTitle, path: AppRoutes.technologies_field(field) }, { title: t("learning_map"), path: "" }]} />
            <SideLayout>
                <SideColumn>
                    <PageSideCard title={title} subtitle={t("learning_map_intro")}>
                        <div className="flex flex-col gap-1.5 pt-1">
                            <p className="text-sm font-medium">{t("map_progress", { done, total })}</p>
                            <div
                                role="progressbar"
                                aria-label={t("map_progress", { done, total })}
                                aria-valuemin={0}
                                aria-valuemax={total}
                                aria-valuenow={done}
                                className="h-2 w-full overflow-hidden rounded-full bg-secondary"
                            >
                                <div className="h-full rounded-full bg-highlight transition-[width]" style={{ width: `${percent}%` }} />
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Link
                                href={AppRoutes.technologies_field(field)}
                                className="inline-flex w-fit items-center gap-1 text-sm text-highlight hover:underline"
                            >
                                <RiMapLine aria-hidden className="size-4" />
                                {t("map_all_field_technologies", { field: fieldTitle })}
                            </Link>
                            {anyLearned && (
                                <button
                                    type="button"
                                    onClick={reset}
                                    className="inline-flex w-fit items-center gap-1 rounded-md border border-border bg-transparent px-2.5 py-1 text-sm text-card-foreground hover:border-highlight"
                                >
                                    <RiRestartLine aria-hidden className="size-4" />
                                    {t("map_reset")}
                                </button>
                            )}
                        </div>
                    </PageSideCard>
                    <LearningMapsCard current={field} />
                    <MapExportCard field={field} stages={stages} learned={ready ? learned : EMPTY} picks={picks} />
                </SideColumn>
                <div className="flex min-w-0 flex-col gap-4">
                    <PathSummary field={field} stages={stages} picks={picks} onReset={resetPath} />
                    <ol className="ms-4 flex min-w-0 flex-col gap-4 border-s-2 border-border pb-1">
                        {stages.map((stage, index) => (
                            <MapStage
                                key={stage.id}
                                field={field}
                                stage={stage}
                                number={index + 1}
                                learned={learned}
                                ready={ready}
                                onToggle={toggleLearned}
                                view={stageView(stage, stages, picks)}
                                pick={picks[stage.id]}
                                onPick={(id) => choose(stage.id, id)}
                            />
                        ))}
                    </ol>
                </div>
            </SideLayout>
        </main>
    )
}
