import {
    CAR_BODIES,
    CAR_COMPANIES,
    CAR_COMPANY_IDS,
    CAR_DRIVETRAINS,
    CAR_ENGINE_LAYOUTS,
    CAR_PAGE_SIZES,
    CAR_FUELS,
    CAR_SEAT_GROUPS,
    CAR_SEGMENTS,
    CAR_SORTS,
    CAR_TAGS,
    CAR_TRANSMISSIONS,
    CATALOG_VIEWS,
    COMPANY_SORTS,
    DEFAULT_CARS_FILTERS,
    EMPTY_RANGE,
    MAX_RANGE_VALUE,
    MAX_SEARCH_LENGTH,
} from "../constants"
import type { CarsFilters, NumberRange } from "../types"

function pickValid<T extends string>(value: unknown, allowed: readonly T[]): T[] {
    if (!Array.isArray(value)) return []
    return allowed.filter((item) => value.includes(item))
}

function validLimit(value: unknown): number | null {
    return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= MAX_RANGE_VALUE ? Math.round(value) : null
}

/** A range with valid limits. When the two limits are the wrong way round, they are swapped. */
export function repairRange(raw: unknown): NumberRange {
    const data = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {}
    const min = validLimit(data.min)
    const max = validLimit(data.max)
    if (min !== null && max !== null && min > max) return { min: max, max: min }
    return min === null && max === null ? EMPTY_RANGE : { min, max }
}

const COUNTRY_IDS = [...new Set(CAR_COMPANIES.map((company) => company.country))]

/** Turns anything read back from the device into valid filters. */
export function repairCarsFilters(raw: unknown): CarsFilters {
    const data = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {}
    return {
        search: typeof data.search === "string" ? data.search.slice(0, MAX_SEARCH_LENGTH) : "",
        companies: pickValid(data.companies, CAR_COMPANY_IDS),
        bodies: pickValid(data.bodies, CAR_BODIES),
        layouts: pickValid(data.layouts, CAR_ENGINE_LAYOUTS),
        fuels: pickValid(data.fuels, CAR_FUELS),
        drivetrains: pickValid(data.drivetrains, CAR_DRIVETRAINS),
        transmissions: pickValid(data.transmissions, CAR_TRANSMISSIONS),
        segments: pickValid(data.segments, CAR_SEGMENTS),
        seats: pickValid(data.seats, CAR_SEAT_GROUPS),
        tags: pickValid(data.tags, CAR_TAGS),
        year: repairRange(data.year),
        hp: repairRange(data.hp),
        cc: repairRange(data.cc),
        price: repairRange(data.price),
        founded: repairRange(data.founded),
        classic: data.classic === true,
        inProduction: data.inProduction === true,
        sort: CAR_SORTS.find((item) => item === data.sort) ?? DEFAULT_CARS_FILTERS.sort,
        view: CATALOG_VIEWS.find((item) => item === data.view) ?? DEFAULT_CARS_FILTERS.view,
        countries: pickValid(data.countries, COUNTRY_IDS),
        pageSize: CAR_PAGE_SIZES.find((item) => item === data.pageSize) ?? DEFAULT_CARS_FILTERS.pageSize,
    companySort: COMPANY_SORTS.find((item) => item === data.companySort) ?? DEFAULT_CARS_FILTERS.companySort,
    }
}
