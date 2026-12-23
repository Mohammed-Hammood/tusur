"use client"
import { useTranslation } from "react-i18next"
import { RiCheckLine } from "react-icons/ri"
import { Badge } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib"
import { HIGHLIGHT_BADGE_CLASS } from "@/shared/constants/badges"
import type { FieldId } from "../lib/fields"
import type { StageView } from "../lib/learning-paths"
import { isStageDone } from "../lib/learning-maps"
import { technologyById } from "../lib/technologies-data"
import type { LearningStage, Technology } from "../types"
import { MapItem } from "./map-item-ui"
import { PathChoice } from "./path-choice-ui"

type Props = {
    field: FieldId
    stage: LearningStage
    number: number
    learned: ReadonlySet<string>
    ready: boolean
    onToggle: (id: string) => void
    /** What the step shows for the choices made so far (lib/learning-paths.ts). */
    view: StageView
    /** The chosen technology of a "pick one" step. */
    pick?: string
    onPick: (id: string | null) => void
}

/**
 * One numbered step of a learning map: a dot on the line, its title, how much to learn, why, its technologies and
 * their alternatives. A "pick one" step offers its options as chips; the choice, and the choices of earlier steps,
 * narrow what it shows. The rest stays one click away under "other options".
 */
export function MapStage({ field, stage, number, learned, ready, onToggle, view, pick, onPick }: Props) {
    const { t } = useTranslation("technologies")
    const done = ready && isStageDone(stage, learned, view.items)
    const toTechnologies = (ids: readonly string[]) => ids.map(technologyById).filter((item): item is Technology => item !== undefined)
    const choosing = stage.kind === "one"
    // once chosen, a "pick one" step shows its choice; the other fitting options join the hidden ones
    const shown = choosing && pick ? [pick] : view.items
    const others = choosing && pick ? [...view.items.filter((id) => id !== pick), ...view.hidden] : view.hidden
    const items = toTechnologies(shown)
    const alternatives = toTechnologies(view.alternatives)
    const otherItems = toTechnologies(others)
    const renderItem = (technology: Technology) => (
        <MapItem
            key={technology.id}
            technology={technology}
            learned={learned.has(technology.id)}
            ready={ready}
            onToggle={() => onToggle(technology.id)}
        />
    )
    const titleId = `map-step-${stage.id}`

    return (
        <li className="relative scroll-mt-20 ps-8" aria-labelledby={titleId}>
            <span
                aria-hidden
                className={cn(
                    "absolute -start-[17px] top-4 flex size-8 items-center justify-center rounded-full border-2 text-sm font-semibold",
                    done ? "border-highlight bg-highlight text-white" : "border-border bg-card text-card-foreground",
                    stage.kind === "optional" && !done && "border-dashed",
                )}
            >
                {done ? <RiCheckLine className="size-5" /> : number}
            </span>
            <section className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground">
                <header className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{t("map_step", { number })}</span>
                        <Badge variant="outline" title={t(`map_kind_${stage.kind}_title`)} className={stage.kind === "optional" ? undefined : HIGHLIGHT_BADGE_CLASS}>
                            {t(`map_kind_${stage.kind}`)}
                        </Badge>
                        {done && <Badge variant="outline" title={t("map_stage_done_title")} className={HIGHLIGHT_BADGE_CLASS}>{t("map_stage_done")}</Badge>}
                    </div>
                    <h2 id={titleId} className="scroll-mt-20 text-lg font-semibold leading-tight">{t(`map_${field}_${stage.id}_title`)}</h2>
                    <p className="text-sm text-muted-foreground">{t(`map_${field}_${stage.id}_text`)}</p>
                </header>
                {choosing && view.items.length > 1 && <PathChoice labelledBy={titleId} options={view.items} pick={pick} onPick={onPick} />}
                <ul className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-3">{items.map(renderItem)}</ul>
                {alternatives.length > 0 && (
                    <div className="flex flex-col gap-2 border-t border-border pt-3">
                        <h3 className="text-sm font-medium text-muted-foreground">{t("map_also_good")}</h3>
                        <ul className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-3">{alternatives.map(renderItem)}</ul>
                    </div>
                )}
                {otherItems.length > 0 && (
                    <details className="group border-t border-border pt-3">
                        <summary className="cursor-pointer text-sm text-muted-foreground hover:text-highlight">
                            {t(pick ? "map_other_options" : "map_other_choices", { count: otherItems.length })}
                        </summary>
                        <ul className="mt-2 grid gap-2 opacity-70 sm:grid-cols-2 2xl:grid-cols-3">{otherItems.map(renderItem)}</ul>
                    </details>
                )}
            </section>
        </li>
    )
}
