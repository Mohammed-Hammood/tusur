"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiArrowRightLine, RiRoadMapLine } from "react-icons/ri"
import { PathBar } from "@/components/shared/path-bar"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import { TechnologiesGrid } from "../catalog/technologies-grid-ui"
import { TECHNOLOGY_CATEGORIES } from "../constants"
import { FIELDS, type FieldId } from "../lib/fields"
import { MAPPED_FIELD_IDS } from "../lib/learning-maps"
import { TECHNOLOGIES } from "../lib/technologies-data"
import { PageSideCard } from "../side/page-side-card-ui"
import { FieldNav } from "./field-nav-ui"

/** The technologies used in one field of work, grouped by category, at /technologies/field/<id>. */
export function FieldPage({ field }: { field: FieldId }) {
    const { t } = useTranslation("technologies")
    const title = t(`field_${field}`)
    const ids: readonly string[] = FIELDS[field]
    const items = TECHNOLOGIES.filter((technology) => ids.includes(technology.id))

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title, path: "" }]} />
            <SideLayout>
                <SideColumn>
                    <PageSideCard title={title} subtitle={t("total_count", { count: items.length })}>
                        <FieldNav current={field} />
                    </PageSideCard>
                </SideColumn>
                <div className="flex min-w-0 flex-col gap-6">
                    {MAPPED_FIELD_IDS.includes(field) && (
                        <Link
                            href={AppRoutes.technologies_field_map(field)}
                            className="group flex items-center gap-3 rounded-lg border border-highlight/40 bg-highlight/5 p-4 text-card-foreground no-underline transition-colors hover:border-highlight"
                        >
                            <RiRoadMapLine aria-hidden className="size-8 shrink-0 text-highlight" />
                            <span className="flex min-w-0 flex-1 flex-col">
                                <span className="font-semibold">{t("learning_map_title", { field: title })}</span>
                                <span className="text-sm text-muted-foreground">{t("map_open_text")}</span>
                            </span>
                            <RiArrowRightLine aria-hidden className="size-5 shrink-0 text-highlight transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                        </Link>
                    )}
                    {TECHNOLOGY_CATEGORIES.map((category) => {
                        const group = items.filter((technology) => technology.category === category)
                        if (group.length === 0) return null
                        return (
                            <section key={category} className="flex flex-col gap-2">
                                <h2 className="text-lg font-semibold">{t(`category_${category}`)}</h2>
                                <TechnologiesGrid technologies={group} />
                            </section>
                        )
                    })}
                </div>
            </SideLayout>
        </main>
    )
}
