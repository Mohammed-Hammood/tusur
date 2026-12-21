"use client"
import { useTranslation } from "react-i18next"
import type { TApp } from "@/shared/types"
import { ToolCard } from "./tool-card"

type Props = {
    apps: TApp[]
}

const GRID = "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
/**
 * Headings sit on the page background, a theme color with no text color of its own:
 * they are drawn as small cards, so they are readable on any theme.
 */
export const SECTION_TITLE = "inline-flex w-fit items-baseline gap-2 rounded-full bg-card px-4 py-1.5 text-base font-semibold text-card-foreground shadow-sm"

/** Every app, in one section. */
export function ToolsByCategory({ apps }: Props) {
    const { t } = useTranslation("common")
    return (
        <section aria-labelledby="home-apps" className="flex flex-col gap-3">
            <h2 id="home-apps" className={SECTION_TITLE}>
                {t("apps_menu_label", { ns: "apps" })}
                {/* the number alone: no plural forms to get wrong in five languages */}
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground" aria-label={t("home_tools_count", { count: apps.length })}>{apps.length}</span>
            </h2>
            <div className={GRID}>{apps.map(app => <ToolCard key={app.id} app={app} />)}</div>
        </section>
    )
}
