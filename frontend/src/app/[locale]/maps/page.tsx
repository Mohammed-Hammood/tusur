"use client"
import { useTranslation } from "react-i18next"
import { AppHeading } from "@/components/shared/app-heading"
import { PathBar } from "@/components/shared/path-bar"
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"
import { MapsMap, MapsRecent, MapsSearch, MapStyleSettings } from "@/components/maps"

/** The /maps page: title, search, map style and recent places in the side column, the map as the main content. */
function MapsPage() {
    const { t } = useTranslation()
    return (
        <main className="flex flex-col gap-2.5">
            {/* The app's own crumb comes from the apps list: no subPaths on the app's main page. */}
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="maps">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>
                    <MapsSearch />
                    <MapStyleSettings />
                    <MapsRecent />
                </SideColumn>
                <section className="w-full min-w-0">
                    <MapsMap />
                </section>
            </SideLayout>
        </main>
    )
}
export default MapsPage
