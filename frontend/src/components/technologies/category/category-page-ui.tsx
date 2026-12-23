"use client"
import { useTranslation } from "react-i18next"
import { PathBar } from "@/components/shared/path-bar"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { TechnologiesGrid } from "../catalog/technologies-grid-ui"
import { categoriesOf } from "../lib/categories"
import { TECHNOLOGIES } from "../lib/technologies-data"
import { PageSideCard } from "../side/page-side-card-ui"
import type { TechnologyCategoryId } from "../types"
import { CategoryNav } from "./category-nav-ui"

/** Every technology of one category (its main one or an extra one), at /technologies/category/<id>. */
export function CategoryPage({ category }: { category: TechnologyCategoryId }) {
    const { t } = useTranslation("technologies")
    const title = t(`category_${category}`)
    const items = TECHNOLOGIES.filter((technology) => categoriesOf(technology).includes(category))

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title, path: "" }]} />
            <SideLayout>
                <SideColumn>
                    <PageSideCard title={title} subtitle={t("total_count", { count: items.length })}>
                        <CategoryNav current={category} />
                    </PageSideCard>
                </SideColumn>
                <section className="min-w-0">
                    <TechnologiesGrid technologies={items} />
                </section>
            </SideLayout>
        </main>
    )
}
