"use client"
import { useTranslation } from "react-i18next"
import { AppHeading } from "@/components/shared/app-heading"
import { SideCard } from "@/components/shared/side-card"

/** The mini-app's title (with its icon, the one of the sidebar and the apps list) and description (apps.json), first card of the side column. */
export function TitleCard() {
    const { t } = useTranslation("apps")
    return (
        <SideCard className="gap-1">
            <AppHeading icon="news">{t("news_app_title")}</AppHeading>
            <p className="text-sm text-muted-foreground">{t("news_app_description")}</p>
        </SideCard>
    )
}
