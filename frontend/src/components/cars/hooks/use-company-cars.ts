"use client"

import { useMemo, useState } from "react"
import { DEFAULT_CARS_FILTERS } from "../constants"
import { CARS } from "../lib/cars-data"
import { getCatalogFacts } from "../lib/catalog-facts"
import { getCompanyFacts } from "../lib/company-facts"
import { filterCars } from "../lib/filter-cars"
import type { CarCompanyId, CarSortId } from "../types"

/** The models of one company in the chosen order, with the facts about them. The order is local to the page. */
export function useCompanyCars(company: CarCompanyId) {
    const [sort, setSort] = useState<CarSortId>(DEFAULT_CARS_FILTERS.sort)
    const cars = useMemo(() => CARS.filter((car) => car.company === company), [company])
    const facts = useMemo(() => getCompanyFacts(cars), [cars])
    // Only the orders that at least one of these models has data for.
    const sorts = useMemo(() => getCatalogFacts(cars).sorts, [cars])
    const sorted = useMemo(() => filterCars(cars, { ...DEFAULT_CARS_FILTERS, sort }, () => ""), [cars, sort])
    return { cars: sorted, facts, sorts, sort, setSort }
}
