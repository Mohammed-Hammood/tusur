"use client"
import { AppHeading } from "@/components/shared/app-heading"
import { useTranslation } from "react-i18next"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { cn } from "@/shared/lib"
import { GRADE_LEVELS, LEVEL_DOT_CLASS } from "../constants"

/**
 * The title, the description, the color key of the grades and what the gradings are. Collapsible: its toggle is the
 * page's h1 (an h2 on a page with its own h1, such as a book's contents).
 */
export function HadithTitleCard({ headingAs = "h1" }: { headingAs?: "h1" | "h2" }) {
    const { t } = useTranslation("hadith")

    return (
        <CollapsibleSideCard title={<AppHeading as="span" icon="hadith">{t("page_title")}</AppHeading>} label={t("page_title")} headingAs={headingAs}>
            <p className="text-sm text-muted-foreground">{t("page_description")}</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm" aria-label={t("legend_label")}>
                {GRADE_LEVELS.map((level) => (
                    <li key={level} className="flex items-center gap-1.5">
                        <span className={cn("size-2.5 rounded-full", LEVEL_DOT_CLASS[level])} aria-hidden />
                        {t(`level_${level}`)}
                    </li>
                ))}
            </ul>
            <p className="text-xs text-muted-foreground">{t("grading_note")}</p>
            <p className="text-xs text-muted-foreground">{t("scope_note")}</p>
        </CollapsibleSideCard>
    )
}
