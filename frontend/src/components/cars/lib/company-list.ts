import { CAR_COMPANIES } from "../constants"
import type { Car, CarCompany, CarCountryId, CarsFilters, CompanySortId, NumberRange } from "../types"
import { CARS } from "./cars-data"
import { isRangeActive } from "./filter-cars"
import { normalizeSearch } from "./normalize-search"

/** One company in the company list: the company and what the catalog holds about it. */
export type CompanyEntry = {
    company: CarCompany
    /** Number of its cars in the catalog. */
    models: number
    /** First years of production of its oldest and newest model; `null` when it has none. */
    years: NumberRange
}

export function getCompanyEntries(cars: readonly Car[]): CompanyEntry[] {
    return CAR_COMPANIES.map((company) => {
        const years = cars.filter((car) => car.company === company.id).map((car) => car.year)
        return {
            company,
            models: years.length,
            years: years.length > 0 ? { min: Math.min(...years), max: Math.max(...years) } : { min: null, max: null },
        }
    })
}

export const COMPANY_ENTRIES: readonly CompanyEntry[] = getCompanyEntries(CARS)

/** The countries that at least one company is from, in the order of the companies. */
export const COMPANY_COUNTRIES: readonly CarCountryId[] = [...new Set(CAR_COMPANIES.map((company) => company.country))]

type CompanyFilters = Pick<CarsFilters, "search" | "countries" | "founded" | "companySort">

const inRange = (value: number, { min, max }: NumberRange) => (min === null || value >= min) && (max === null || value <= max)

const byName = (a: CompanyEntry, b: CompanyEntry) => a.company.name.localeCompare(b.company.name, "en")

const SORTS: Record<CompanySortId, (a: CompanyEntry, b: CompanyEntry) => number> = {
    name_asc: byName,
    founded_asc: (a, b) => a.company.founded - b.company.founded || byName(a, b),
    founded_desc: (a, b) => b.company.founded - a.company.founded || byName(a, b),
    models_desc: (a, b) => b.models - a.models || byName(a, b),
}

/** Applies search, country, founding year and sort. `searchText` returns everything that search should match. */
export function filterCompanies(entries: readonly CompanyEntry[], filters: CompanyFilters, searchText: (company: CarCompany) => string): CompanyEntry[] {
    const words = normalizeSearch(filters.search).split(/\s+/).filter(Boolean)
    return entries
        .filter(({ company }) => {
            if (filters.countries.length > 0 && !filters.countries.includes(company.country)) return false
            if (isRangeActive(filters.founded) && !inRange(company.founded, filters.founded)) return false
            if (words.length === 0) return true
            const text = normalizeSearch(searchText(company))
            return words.every((word) => text.includes(word))
        })
        .sort(SORTS[filters.companySort])
}

/** How many companies each country would show, with search and founding year as they are now (the country selection itself is left out). */
export function companyCountryCounts(
    entries: readonly CompanyEntry[],
    filters: CompanyFilters,
    searchText: (company: CarCompany) => string,
): Record<string, number> {
    const counts: Record<string, number> = {}
    for (const { company } of filterCompanies(entries, { ...filters, countries: [] }, searchText)) counts[company.country] = (counts[company.country] ?? 0) + 1
    return counts
}
