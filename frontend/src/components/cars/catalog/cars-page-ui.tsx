"use client"

import { useRef } from "react"
import { Pagination } from "@/components/shared/pagination"
import { PathBar } from "@/components/shared/path-bar"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { CompaniesGrid } from "../company/companies-grid-ui"
import { CompareCard } from "../compare/compare-card-ui"
import { ExportCard } from "../export/export-card-ui"
import { CompanyFiltersCard } from "../filters/company-filters-card-ui"
import { FiltersCard } from "../filters/filters-card-ui"
import { EXPORT_FILE_BASENAME, serializeCars } from "../lib/export-cars"
import { COMPANY_FILE_BASENAME, serializeCompanies } from "../lib/export-companies"
import { useCarsFilters } from "../hooks/use-cars-filters"
import { useFilteredCars } from "../hooks/use-filtered-cars"
import { useFilteredCompanies } from "../hooks/use-filtered-companies"
import { usePagedList } from "../hooks/use-paged-list"
import { useCompareLoad } from "../hooks/use-compare-load"
import { useFiltersUrlSync } from "../hooks/use-filters-url-sync"
import { TitleCard } from "../title-card/title-card-ui"
import { CarsGrid } from "./cars-grid-ui"

export function CarsPage() {
    useFiltersUrlSync()
    useCompareLoad()
    const { view } = useCarsFilters()
    // Filtered once here: the filters card shows the count and the grid shows the items.
    const cars = useFilteredCars()
    const { companies, countryCounts } = useFilteredCompanies()

    const pagedCars = usePagedList(cars)
    const pagedCompanies = usePagedList(companies)
    const paged = view === "companies" ? pagedCompanies : pagedCars
    const listTop = useRef<HTMLElement>(null)
    const goTo = (page: number) => {
        paged.setPage(page)
        listTop.current?.scrollIntoView({ block: "start", behavior: "smooth" })
    }
    const pagination = paged.total > paged.pageSize && <Pagination page={paged.page} limit={paged.pageSize} totalCount={paged.total} setPage={goTo} />

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <TitleCard />
                    <CompareCard />
                    {view === "companies" ? (
                        <>
                            <CompanyFiltersCard count={companies.length} countryCounts={countryCounts} />
                            <ExportCard
                                count={companies.length}
                                baseName={COMPANY_FILE_BASENAME}
                                serialize={(format, t, locale) => serializeCompanies(companies, format, t, locale)}
                                hintKey="export_companies_hint"
                                emptyKey="export_companies_empty"
                            />
                        </>
                    ) : (
                        <>
                            <FiltersCard count={cars.length} />
                            <ExportCard
                                count={cars.length}
                                baseName={EXPORT_FILE_BASENAME}
                                serialize={(format, t, locale) => serializeCars(cars, format, t, locale)}
                                hintKey="export_hint"
                                emptyKey="export_empty"
                            />
                        </>
                    )}
                </SideColumn>
                <section ref={listTop} className="flex min-w-0 scroll-mt-20 flex-col gap-4">
                    {pagination}
                    {view === "companies" ? <CompaniesGrid companies={pagedCompanies.items} /> : <CarsGrid cars={pagedCars.items} />}
                    {pagination}
                </section>
            </SideLayout>
        </main>
    )
}
