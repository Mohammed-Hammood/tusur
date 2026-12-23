"use client"
import { useRef } from "react"
import { Pagination } from "@/components/shared/pagination"
import { PathBar } from "@/components/shared/path-bar"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { ExportCard } from "../export/export-card-ui"
import { FiltersCard } from "../filters/filters-card-ui"
import { useFilteredTechnologies } from "../hooks/use-filtered-technologies"
import { useFiltersUrlSync } from "../hooks/use-filters-url-sync"
import { usePagedTechnologies } from "../hooks/use-paged-technologies"
import { LearningMapsCard } from "../learning-map/learning-maps-card-ui"
import { TitleCard } from "../title-card/title-card-ui"
import { TechnologiesGrid } from "./technologies-grid-ui"

/**
 * The catalogue: side column (title, learning maps, filters, export) | the matching technologies as cards, one page
 * at a time. The filters are saved on the device and written in the address (?q=...&category=...&page=2), so a
 * filtered list can be shared. The export takes every match, not only the page.
 */
export function TechnologiesPage() {
    useFiltersUrlSync()
    const technologies = useFilteredTechnologies()
    const paged = usePagedTechnologies(technologies)
    const listTop = useRef<HTMLElement>(null)

    const goTo = (page: number) => {
        paged.setPage(page)
        listTop.current?.scrollIntoView({ block: "start", behavior: "smooth" })
    }
    const pagination = paged.total > paged.pageSize && (
        <Pagination page={paged.page} limit={paged.pageSize} totalCount={paged.total} setPage={goTo} />
    )

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <TitleCard />
                    <LearningMapsCard />
                    <FiltersCard count={technologies.length} />
                    <ExportCard technologies={technologies} />
                </SideColumn>
                <section ref={listTop} className="flex min-w-0 scroll-mt-20 flex-col gap-4">
                    {pagination}
                    <TechnologiesGrid technologies={paged.items} />
                    {pagination}
                </section>
            </SideLayout>
        </main>
    )
}
