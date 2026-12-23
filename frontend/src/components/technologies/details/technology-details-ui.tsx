"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { PathBar } from "@/components/shared/path-bar"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import { categoriesOf } from "../lib/categories"
import { getRelations } from "../lib/relations"
import { productsOf, TECHNOLOGIES } from "../lib/technologies-data"
import { RatingCard } from "../rating/rating-ui"
import { PageSideCard } from "../side/page-side-card-ui"
import { TechCard } from "../tech-card/tech-card-ui"
import { TechLogo } from "../tech-card/tech-logo-ui"
import type { Technology } from "../types"
import { LearningLinks } from "./learning-links-ui"
import { RepoStatsCard } from "./repo-stats-ui"
import { SECTION_CLASS } from "../constants"
import { VersionHistory } from "./version-history-ui"

const CHIP_CLASS = "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-sm text-inherit no-underline transition-colors hover:border-highlight"

/** A card of linked technologies (products, alternatives, built with, more in the category): logo and name, what it is on hover. */
function TechnologyLinks({ title, items, className }: { title: string; items: readonly Technology[]; className: string }) {
    const { t } = useTranslation("technologies")
    if (items.length === 0) return null
    return (
        <section className={SECTION_CLASS}>
            <h2 className="font-semibold">{title}</h2>
            <ul className="flex flex-wrap gap-2">
                {items.map((item) => (
                    <li key={item.id}>
                        <Link href={AppRoutes.technology(item.id)} title={t(`tech_${item.id}_what`)} className={`${CHIP_CLASS} ${className}`}>
                            <TechLogo logo={item.logo} size="xs" />
                            {item.name}
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}

/** One technology, at /technologies/<id>: its card, live repository stats, learning links, versions and related technologies. */
export function TechnologyDetails({ id }: { id: string }) {
    const { t } = useTranslation("technologies")
    const technology = TECHNOLOGIES.find((item) => item.id === id)
    if (!technology) return null

    const own = categoriesOf(technology)
    const related = TECHNOLOGIES.filter((item) => item.id !== id && categoriesOf(item).some((category) => own.includes(category)))

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: technology.name, path: "" }]} />
            <SideLayout>
                <SideColumn>
                    <PageSideCard title={technology.name} subtitle={t(`tech_${technology.id}_what`)} />
                </SideColumn>
                <div className="flex min-w-0 flex-col gap-4">
                    <TechCard technology={technology} />
                    <TechnologyLinks title={t("products")} items={productsOf(id)} className="border-highlight/40" />
                    <RatingCard technology={technology} />
                    <RepoStatsCard technology={technology} />
                    <LearningLinks id={id} />
                    <VersionHistory id={id} />
                    {getRelations(id).map((group) => (
                        <TechnologyLinks
                            key={group.key}
                            title={t(group.key)}
                            items={TECHNOLOGIES.filter((item) => group.ids.includes(item.id))}
                            className="border-highlight/40"
                        />
                    ))}
                    <TechnologyLinks title={t("more_in_category")} items={related} className="border-border" />
                </div>
            </SideLayout>
        </main>
    )
}
