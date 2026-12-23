import { CATALOG_VIEWS, COMPANY_SORTS, DEFAULT_CARS_FILTERS, FLAG_FILTER_KEYS, LIST_FILTER_KEYS, MAX_SEARCH_LENGTH, RANGE_FILTER_KEYS } from "../constants"
import type { CarsFilters, FlagFilterKey, ListFilterKey, NumberRange, RangeFilterKey } from "../types"
import { isRangeActive } from "./filter-cars"
import { repairCarsFilters } from "./saved-filters"

/** Query parameter of each list filter (the filter names are long, the address should be short). */
const LIST_PARAMS: Record<ListFilterKey, string> = {
    companies: "company",
    countries: "country",
    bodies: "body",
    layouts: "layout",
    fuels: "fuel",
    drivetrains: "drive",
    transmissions: "gearbox",
    segments: "segment",
    seats: "seats",
    tags: "tag",
}

const FLAG_PARAMS: Record<FlagFilterKey, string> = { classic: "classic", inProduction: "production" }

/** The range filters of each view; the address holds only the ones of the view that is open. */
const CAR_RANGES = ["year", "hp", "cc", "price"] as const satisfies readonly RangeFilterKey[]

const ALL_PARAMS = ["q", "sort", "view", "csort", "limit", ...Object.values(LIST_PARAMS), ...RANGE_FILTER_KEYS, ...Object.values(FLAG_PARAMS)]

const list = (value: string | null) => (value ? value.split(",").filter(Boolean) : [])

/** "1960-1990", "1960-" (from 1960) and "-1990" (up to 1990). Anything else is no limit. */
function parseRange(value: string | null): NumberRange {
    const match = /^(\d{1,6})?-(\d{1,6})?$/.exec(value ?? "")
    if (!match) return { min: null, max: null }
    return { min: match[1] ? Number(match[1]) : null, max: match[2] ? Number(match[2]) : null }
}

const formatRange = ({ min, max }: NumberRange) => `${min ?? ""}-${max ?? ""}`

/** Filters from a query string, or null when it holds none. Unknown values are dropped. */
export function parseFiltersFromSearch(search: string): CarsFilters | null {
    const params = new URLSearchParams(search)
    if (!ALL_PARAMS.some((name) => params.has(name))) return null

    const raw: Record<string, unknown> = {
        search: (params.get("q") ?? "").slice(0, MAX_SEARCH_LENGTH),
        sort: params.get("sort") ?? undefined,
        view: CATALOG_VIEWS.find((item) => item === params.get("view")),
        companySort: COMPANY_SORTS.find((item) => item === params.get("csort")),
        pageSize: Number(params.get("limit")),
    }
    for (const key of LIST_FILTER_KEYS) raw[key] = list(params.get(LIST_PARAMS[key]))
    for (const key of RANGE_FILTER_KEYS) raw[key] = parseRange(params.get(key))
    for (const key of FLAG_FILTER_KEYS) raw[key] = params.get(FLAG_PARAMS[key]) === "1"
    return repairCarsFilters(raw)
}

/** The page of a query string (1 when it has none or a wrong one). */
export function parsePageFromSearch(search: string): number {
    const page = Number(new URLSearchParams(search).get("page"))
    return Number.isInteger(page) && page >= 1 && page <= 100_000 ? page : 1
}

/** Query string (with the leading `?`, or an empty string) that holds only the non-default filters of the view that is open, and the page when it is not the first. */
export function filtersToSearch(filters: CarsFilters, page = 1): string {
    const params = new URLSearchParams()
    const query = filters.search.trim()
    if (query) params.set("q", query)

    if (filters.view === "companies") {
        params.set("view", "companies")
        if (filters.countries.length > 0) params.set("country", filters.countries.join(","))
        if (isRangeActive(filters.founded)) params.set("founded", formatRange(filters.founded))
        if (filters.companySort !== DEFAULT_CARS_FILTERS.companySort) params.set("csort", filters.companySort)
    } else {
        for (const key of LIST_FILTER_KEYS) {
            const values: readonly string[] = filters[key]
            if (values.length > 0) params.set(LIST_PARAMS[key], values.join(","))
        }
        for (const key of CAR_RANGES) {
            if (isRangeActive(filters[key])) params.set(key, formatRange(filters[key]))
        }
        for (const key of FLAG_FILTER_KEYS) if (filters[key]) params.set(FLAG_PARAMS[key], "1")
        if (filters.sort !== DEFAULT_CARS_FILTERS.sort) params.set("sort", filters.sort)
    }
    if (filters.pageSize !== DEFAULT_CARS_FILTERS.pageSize) params.set("limit", String(filters.pageSize))
    if (page > 1) params.set("page", String(page))
    const text = params.toString()
    return text ? `?${text}` : ""
}
