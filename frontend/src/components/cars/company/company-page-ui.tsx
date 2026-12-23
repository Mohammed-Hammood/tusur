"use client"

import { PathBar } from "@/components/shared/path-bar"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { CompareCard } from "../compare/compare-card-ui"
import { useCompareLoad } from "../hooks/use-compare-load"
import { CarCard } from "../car-card/car-card-ui"
import { CAR_COMPANIES } from "../constants"
import { useCompanyCars } from "../hooks/use-company-cars"
import type { CarCompanyId } from "../types"
import { CompanyFactsCard } from "./company-facts-card-ui"
import { CompanyModelsCard } from "./company-models-card-ui"
import { CompanyTitleCard } from "./company-title-card-ui"

/** A company: what it is, what stands out among its models, and every model in the catalog. */
export function CompanyPage({ company: id }: { company: CarCompanyId }) {
    useCompareLoad()
    const company = CAR_COMPANIES.find((item) => item.id === id)
    const { cars, facts, sorts, sort, setSort } = useCompanyCars(id)
    if (!company) return null

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: company.name, path: "" }]} />
            <SideLayout>
                <SideColumn>
                    <CompanyTitleCard company={company} />
                    <CompareCard />
                    <CompanyFactsCard company={company} facts={facts} />
                    <CompanyModelsCard count={cars.length} sort={sort} sorts={sorts} onSortChange={setSort} />
                </SideColumn>
                <ul className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
                    {cars.map((car) => (
                        <li key={car.id}>
                            {/* The page is about this company, so the cards do not repeat its name and website. */}
                            <CarCard car={car} showCompany={false} />
                        </li>
                    ))}
                </ul>
            </SideLayout>
        </main>
    )
}
