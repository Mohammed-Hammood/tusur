"use client"

import Link from "next/link"
import { useTranslation } from "react-i18next"
import { PathBar } from "@/components/shared/path-bar"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { formatNumber } from "../lib/format-number"
import { CompareCard } from "../compare/compare-card-ui"
import { useCompareLoad } from "../hooks/use-compare-load"
import { CarCard } from "../car-card/car-card-ui"
import { PageSideCard } from "../side/page-side-card-ui"
import { CompanyPageButton } from "../company/company-link-ui"
import { CAR_COMPANIES } from "../constants"
import type { Car } from "../types"
import { CARS, getCar } from "../lib/cars-data"
import { carPath } from "../lib/paths"
import { getNearbyCars, getRelatedCars } from "../lib/related-cars"

/** How many other cars of the company the detail page links to. */
const MORE_LIMIT = 12

export function CarDetails({ id }: { id: string }) {
    const { t, i18n } = useTranslation("cars")
    useCompareLoad()
    const car = getCar(id)
    if (!car) return null

    const company = CAR_COMPANIES.find((item) => item.id === car.company)
    const versions = getRelatedCars(CARS, car)
    const more = getNearbyCars(CARS, car, MORE_LIMIT).filter((item) => !versions.includes(item))

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: car.name, path: "" }]} />
            <SideLayout>
                <SideColumn>
                    <PageSideCard
                        title={car.name}
                        summary={
                            company
                                ? t("car_summary", {
                                      name: car.name,
                                      body: t(`body_${car.body}`).toLowerCase(),
                                      company: company.name,
                                      country: t(`country_${company.country}`),
                                      year: formatNumber(car.year, i18n.language),
                                  })
                                : undefined
                        }
                    >
                        {company && <CompanyPageButton company={company} />}
                    </PageSideCard>
                    <CompareCard />
                </SideColumn>
                <div className="flex min-w-0 flex-col gap-4">
                    <CarCard car={car} detailed />
                    {versions.length > 0 && (
                        <section aria-labelledby="car-versions" className="flex flex-col gap-2">
                            <h2 id="car-versions" className="font-semibold">
                                {t("other_versions", { model: car.model })}
                            </h2>
                            <CarLinks cars={versions} />
                        </section>
                    )}
                    {more.length > 0 && (
                        <section aria-labelledby="car-more" className="flex flex-col gap-2">
                            <h2 id="car-more" className="font-semibold">
                                {t("more_from_company", { company: company?.name })}
                            </h2>
                            <CarLinks cars={more} />
                        </section>
                    )}
                </div>
            </SideLayout>
        </main>
    )
}

function CarLinks({ cars }: { cars: readonly Car[] }) {
    return (
        <ul className="flex flex-wrap gap-2">
            {cars.map((item) => (
                <li key={item.id}>
                    <Link href={carPath(item.id)} className="inline-block rounded-md border border-border bg-card px-2.5 py-1 text-sm text-card-foreground hover:bg-accent">
                        {item.name}
                    </Link>
                </li>
            ))}
        </ul>
    )
}
