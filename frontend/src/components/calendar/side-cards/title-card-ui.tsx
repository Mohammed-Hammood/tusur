"use client"
import { AppHeading } from "@/components/shared/app-heading"
import { useTranslation } from "react-i18next"
import { SideCard } from "@/components/shared/side-card"
import { cn } from "@/shared/lib"
import { EVENT_DOT_CLASS, EVENT_LEGEND } from "../constants"

/** The title, the description and the color key of the events. */
export function CalendarTitleCard() {
    const { t } = useTranslation("calendar")

    return (
        <SideCard className="gap-2">
            <AppHeading icon="calendar">{t("page_title")}</AppHeading>
            <p className="text-sm text-muted-foreground">{t("page_description")}</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm" aria-label={t("legend_label")}>
                {EVENT_LEGEND.map(({ style, labelKey }) => (
                    <li key={style} className="flex items-center gap-1.5">
                        <span className={cn("size-2.5 rounded-full", EVENT_DOT_CLASS[style])} aria-hidden />
                        {t(labelKey)}
                    </li>
                ))}
            </ul>
            <p className="text-xs text-muted-foreground">{t("sunset_note")}</p>
        </SideCard>
    )
}
