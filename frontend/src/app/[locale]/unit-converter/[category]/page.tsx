"use client"
import { AppHeading } from "@/components/shared/app-heading"
import { useParams } from "next/navigation"
import { useTranslation } from "react-i18next"
import { useUnitConverter } from "@/components/unit-converter/hooks"
import {
    UnitConverterAllUnits,
    UnitConverterCategories,
    UnitConverterHistory,
    UnitConverterResult,
    UnitConverterSettings,
} from "@/components/unit-converter"
import { PathBar } from "@/components/shared/path-bar"
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"

/**
 * Unit converter: works fully offline (the units are in shared/constants/units.ts).
 * Same layout as the currency converter: side column (title, settings, recent actions) | result, the value
 * in every unit and the categories. On small screens the side column is stacked above the result.
 * The address is /unit-converter/length.
 */
export default function UnitConverterPage() {
    const { t } = useTranslation()
    const { category } = useParams<{ category: string }>()
    const converter = useUnitConverter(category)

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="convert">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>
                    <UnitConverterSettings converter={converter} />
                    <UnitConverterHistory converter={converter} />
                </SideColumn>

                <section className="mx-auto flex w-full max-w-[900px] min-w-0 flex-col gap-3">
                    <UnitConverterResult converter={converter} />
                    <UnitConverterAllUnits converter={converter} />
                    <UnitConverterCategories converter={converter} />
                </section>
            </SideLayout>
        </main>
    )
}
