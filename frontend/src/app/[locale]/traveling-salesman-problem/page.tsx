"use client"
import { AppHeading } from "@/components/shared/app-heading"
import { useTranslation } from "react-i18next"
import { useTsp } from "@/components/tsp/hooks"
import { PathBar } from "@/components/shared/path-bar"
import { TspHistory, TspMatrix, TspResults, TspSettings } from "@/components/tsp"
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"

/**
 * Traveling Salesman Problem (branch and bound).
 * Same layout as the books/movies pages: side column (title, settings, recent actions) | matrix and result.
 * On small screens the side column is stacked above the matrix.
 */
export default function TravelingSalesmanProblemPage() {
    const { t } = useTranslation()
    const tsp = useTsp()

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="route">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>
                    <TspSettings tsp={tsp} />
                    <TspHistory tsp={tsp} />
                </SideColumn>

                <section className="mx-auto flex w-full max-w-[900px] min-w-0 flex-col gap-3">
                    <TspMatrix tsp={tsp} />
                    <TspResults tsp={tsp} />
                </section>
            </SideLayout>
        </main>
    )
}
