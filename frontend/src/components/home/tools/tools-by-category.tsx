"use client"
import { useTranslation } from "react-i18next"
import { RiSearchEyeLine } from "react-icons/ri"
import { AppCategoryFilters, groupAppsByCategory } from "@/shared/constants/apps-list"
import type { TApp } from "@/shared/types"
import { searchApps } from "../lib"
import { ToolCard } from "./tool-card"
import { cn } from "@/shared/lib/cn"
import { HOME_CARD, HOME_MUTED } from "../constants"

type Props = {
    apps: TApp[]
    query: string
}

const GRID = "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
/** Headings sit on the stars background (always dark): transparent pills with white text, like the home cards. */
export const SECTION_TITLE = cn("inline-flex w-fit items-baseline gap-2 rounded-full px-4 py-1.5 text-base font-semibold", HOME_CARD)

/** Every tool, grouped by category (Self-improvement, Programming...); while searching, the matching tools only. */
export function ToolsByCategory({ apps, query }: Props) {
    const { t } = useTranslation("common")
    const categoryLabel = (value: string) =>
        t(`category_${value}`, { ns: "apps", defaultValue: AppCategoryFilters.find(c => c.value === value)?.label ?? value })

    if (query.trim()) {
        const results = searchApps(apps, query, t)
        return (
            <section className="flex flex-col gap-3" aria-live="polite">
                <h2 className={SECTION_TITLE}>{t("home_results", { count: results.length, query: query.trim() })}</h2>
                {results.length ? (
                    <div className={GRID}>{results.map(app => <ToolCard key={app.id} app={app} />)}</div>
                ) : (
                    <div className={cn("flex flex-col items-center gap-2 rounded-xl border-dashed p-8 text-center", HOME_CARD)}>
                        <RiSearchEyeLine aria-hidden className={cn("size-8", HOME_MUTED)} />
                        <p className="font-medium">{t("home_no_results")}</p>
                        <p className={cn("text-sm", HOME_MUTED)}>{t("home_no_results_hint")}</p>
                    </div>
                )}
            </section>
        )
    }

    return (
        <div className="flex flex-col gap-8">
            {groupAppsByCategory(apps).map(group => (
                <section key={group.category} aria-labelledby={`home-category-${group.category}`} className="flex flex-col gap-3">
                    <h2 id={`home-category-${group.category}`} className={SECTION_TITLE}>
                        {categoryLabel(group.category)}
                        {/* the number alone: no plural forms to get wrong in five languages */}
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-medium tabular-nums text-white/80" aria-label={t("home_tools_count", { count: group.apps.length })}>{group.apps.length}</span>
                    </h2>
                    <div className={GRID}>{group.apps.map(app => <ToolCard key={app.id} app={app} />)}</div>
                </section>
            ))}
        </div>
    )
}
