"use client"
import { AppHeading } from "@/components/shared/app-heading"
import { useTranslation } from "react-i18next"
import { PrayerTimesQuery } from "@/components/prayer-times"
import { PrayerTimesDisplay, PrayerTimesFilters, PrayerTimesHistory } from "@/components/prayer-times"
import { PathBar } from "@/components/shared/path-bar"
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"

/**
 * Side column (title, filters, history of the last searches) and the prayer times next to it.
 * On small screens the side cards are above the times; filters and history start collapsed.
 */
function PrayerTimesPage() {
    const { t } = useTranslation()
    const prayer = PrayerTimesQuery()

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: "page_title", path: "" }]} />

            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="prayer">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>
                    <PrayerTimesFilters prayer={prayer} />
                    <PrayerTimesHistory prayer={prayer} />
                </SideColumn>

                <section className="w-full min-w-0">
                    <PrayerTimesDisplay prayer={prayer} />
                </section>
            </SideLayout>
        </main>
    )
}

export default PrayerTimesPage
