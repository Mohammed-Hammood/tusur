"use client"
import { Fragment, useState } from "react"
import { useTranslation } from "react-i18next"
import { RiArrowRightSLine, RiRouteLine, RiShareLine, RiRestartLine } from "react-icons/ri"
import { SocialShareModal } from "@/components/shared/modals"
import { Button } from "@/components/shared/shadcn-ui"
import type { FieldId } from "../lib/fields"
import { technologyById } from "../lib/technologies-data"
import { TechLogo } from "../tech-card/tech-logo-ui"
import type { LearningStage } from "../types"

type Props = {
    field: FieldId
    stages: readonly LearningStage[]
    picks: Readonly<Record<string, string>>
    onReset: () => void
}

/** "Your path": the choices made on the map, in the order of the steps, with buttons to share and clear them. */
export function PathSummary({ field, stages, picks, onReset }: Props) {
    const { t } = useTranslation("technologies")
    const [sharedPath, setSharedPath] = useState<string | null>(null)
    const chosen = stages.filter((stage) => picks[stage.id]).map((stage) => ({ stage, technology: technologyById(picks[stage.id]) }))
    const hasChoices = stages.some((stage) => stage.kind === "one")
    if (!hasChoices) return null
    const title = t("learning_map_title", { field: t(`field_${field}`) })

    return (
        <section aria-labelledby="map-your-path" className="flex flex-col gap-2.5 rounded-lg border border-highlight/40 bg-card p-4 text-card-foreground">
            <h2 id="map-your-path" className="flex items-center gap-2 font-semibold">
                <RiRouteLine aria-hidden className="size-5 text-highlight" />
                {t("map_your_path")}
            </h2>
            {chosen.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("map_your_path_empty")}</p>
            ) : (
                <>
                    <ol className="flex flex-wrap items-center gap-1.5">
                        {chosen.map(({ stage, technology }, index) => (
                            <Fragment key={stage.id}>
                                {index > 0 && <RiArrowRightSLine aria-hidden className="size-4 text-muted-foreground rtl:-scale-x-100" />}
                                <li>
                                    <a
                                        href={`#map-step-${stage.id}`}
                                        title={t(`map_${field}_${stage.id}_title`)}
                                        className="inline-flex items-center gap-1.5 rounded-full border border-highlight/60 bg-highlight/10 px-2.5 py-1 text-sm font-medium hover:border-highlight"
                                    >
                                        {technology && <TechLogo logo={technology.logo} size="xs" />}
                                        {technology?.name ?? picks[stage.id]}
                                    </a>
                                </li>
                            </Fragment>
                        ))}
                    </ol>
                    <div className="flex flex-wrap gap-2">
                        <Button type="button" variant="outline" size="sm" className="gap-2" onClick={() => setSharedPath(`${window.location.pathname}${window.location.search}`)}>
                            <RiShareLine aria-hidden className="size-4" />
                            {t("map_share_path")}
                        </Button>
                        <Button type="button" variant="ghost" size="sm" className="gap-2" onClick={onReset}>
                            <RiRestartLine aria-hidden className="size-4" />
                            {t("map_clear_choices")}
                        </Button>
                    </div>
                </>
            )}
            <SocialShareModal open={sharedPath !== null} onClose={() => setSharedPath(null)} item={sharedPath ? { title, path: sharedPath } : null} />
        </section>
    )
}
