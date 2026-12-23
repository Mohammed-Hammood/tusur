"use client"
import { AppHeading } from "@/components/shared/app-heading"
import { useTranslation } from "react-i18next"
import { useDeterminant } from "@/components/determinant/hooks"
import { DeterminantHistory, DeterminantMatrix, DeterminantSettings } from "@/components/determinant"
import { PathBar } from "@/components/shared/path-bar"
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"

export default function DeterminantPage() {
    const { t } = useTranslation()
    const determinant = useDeterminant()

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: "page_title", path: "" }]} />

            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="matrix">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>

                    <DeterminantSettings determinant={determinant} />
                    <DeterminantHistory determinant={determinant} />
                </SideColumn>

                <section className="mx-auto flex w-full max-w-[720px] flex-col gap-3 min-w-0 w-full">
                    <DeterminantMatrix determinant={determinant} />
                </section>
            </SideLayout>
        </main>
    )
}
