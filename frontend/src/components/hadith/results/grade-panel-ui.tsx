"use client"
import { useTranslation } from "react-i18next"
import { cn } from "@/shared/lib"
import { LEVEL_BADGE_CLASS, LEVEL_DOT_CLASS } from "../constants"
import type { HadithT, TraditionT } from "../types"

const TRADITIONS: readonly TraditionT[] = ["sunni", "shia"]

/**
 * Two columns, one per tradition. A grading is shown only under the tradition of its scholar;
 * when the data has nothing for a tradition, the column says so instead of guessing.
 */
export function HadithGradePanel({ hadith }: { hadith: HadithT }) {
    const { t } = useTranslation("hadith")

    return (
        <section aria-label={t("grades_title")} className="rounded-lg bg-muted/60 p-3">
            <h3 className="mb-2 text-sm font-semibold">{t("grades_title")}</h3>
            <div className="grid gap-3 sm:grid-cols-2">
                {TRADITIONS.map((tradition) => (
                    <div key={tradition} className="flex flex-col gap-1.5">
                        <h4 className="text-xs font-medium text-muted-foreground">{t(`grades_${tradition}`)}</h4>
                        {tradition !== hadith.tradition ? (
                            <p className="text-sm text-muted-foreground">{t("other_tradition_unavailable")}</p>
                        ) : hadith.gradings.length === 0 ? (
                            <p className="text-sm text-muted-foreground">{t("not_graded")}</p>
                        ) : (
                            <ul className="flex flex-col gap-1.5">
                                {hadith.gradings.map((grading) => (
                                    <li key={grading.scholar} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                                        <span>{grading.scholar}</span>
                                        <span
                                            className={cn("inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium", LEVEL_BADGE_CLASS[grading.level])}
                                            title={t(`level_${grading.level}`)}
                                        >
                                            <span className={cn("size-2 rounded-full", LEVEL_DOT_CLASS[grading.level])} aria-hidden />
                                            {grading.label}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                ))}
            </div>
        </section>
    )
}
