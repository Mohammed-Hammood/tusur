import { CAR_COMPANIES, CLASSIC_AGE_YEARS, LIST_FILTER_KEYS } from "../constants"
import type { Car, CarSeatGroup, CarSortId, CarsFilters, ListFilterKey, NumberRange } from "../types"
import { normalizeSearch } from "./normalize-search"

/** The seat group a car belongs to when filtering. */
export function seatGroup(seats: number): CarSeatGroup {
    if (seats <= 2) return "2"
    if (seats <= 4) return "3_4"
    if (seats === 5) return "5"
    return "6_plus"
}

/** Power per tonne of weight, or null when the weight is not known. */
export function powerToWeight(car: Car): number | null {
    return car.weightKg && car.weightKg > 0 ? (car.hp / car.weightKg) * 1000 : null
}

/** For each list filter, the values of a car that the filter compares with. */
export const LIST_FILTER_VALUES: { [K in ListFilterKey]: (car: Car) => readonly string[] } = {
    companies: (car) => [car.company],
    countries: (car) => [CAR_COMPANIES.find((company) => company.id === car.company)?.country ?? ""],
    bodies: (car) => [car.body],
    layouts: (car) => [car.engine.layout],
    fuels: (car) => [car.fuel],
    drivetrains: (car) => [car.drivetrain],
    transmissions: (car) => [car.transmission],
    segments: (car) => [car.segment],
    seats: (car) => [seatGroup(car.seats)],
    tags: (car) => car.tags ?? [],
}

const inRange = (value: number, { min, max }: NumberRange) => (min === null || value >= min) && (max === null || value <= max)

export function isRangeActive(range: NumberRange) {
    return range.min !== null || range.max !== null
}

/** Sorts that compare one number. A car without the number goes last. */
const NUMERIC_SORTS: Partial<Record<CarSortId, { value: (car: Car) => number | null; direction: 1 | -1 }>> = {
    hp_desc: { value: (car) => car.hp, direction: -1 },
    cc_desc: { value: (car) => car.engine.cc, direction: -1 },
    price_asc: { value: (car) => car.priceUsd ?? null, direction: 1 },
    price_desc: { value: (car) => car.priceUsd ?? null, direction: -1 },
    torque_desc: { value: (car) => car.torqueNm ?? null, direction: -1 },
    top_speed_desc: { value: (car) => car.topSpeedKmh ?? null, direction: -1 },
    acceleration_asc: { value: (car) => car.zeroTo100 ?? null, direction: 1 },
    power_to_weight_desc: { value: powerToWeight, direction: -1 },
}

/**
 * Applies the filters and the sort order. `searchText` returns everything that search should match.
 * `now` is the current year, used by the "classic" filter.
 */
export function filterCars(cars: readonly Car[], filters: CarsFilters, searchText: (car: Car) => string, now: number = new Date().getFullYear()): Car[] {
    const words = normalizeSearch(filters.search).split(/\s+/).filter(Boolean)

    const result = cars.filter((car) => {
        for (const key of LIST_FILTER_KEYS) {
            const wanted: readonly string[] = filters[key]
            if (wanted.length > 0 && !LIST_FILTER_VALUES[key](car).some((value) => wanted.includes(value))) return false
        }
        if (!inRange(car.year, filters.year) || !inRange(car.hp, filters.hp) || !inRange(car.engine.cc, filters.cc)) return false
        if (isRangeActive(filters.price) && (car.priceUsd === undefined || !inRange(car.priceUsd, filters.price))) return false
        if (filters.classic && now - car.year < CLASSIC_AGE_YEARS) return false
        if (filters.inProduction && car.endYear !== undefined) return false
        if (words.length === 0) return true
        const text = normalizeSearch(searchText(car))
        return words.every((word) => text.includes(word))
    })

    const byName = (a: Car, b: Car) => a.name.localeCompare(b.name, "en")
    const byYearThenName = (a: Car, b: Car) => a.year - b.year || byName(a, b)

    const numeric = NUMERIC_SORTS[filters.sort]
    if (numeric) {
        return result.sort((a, b) => {
            const left = numeric.value(a)
            const right = numeric.value(b)
            if (left === null && right === null) return byYearThenName(a, b)
            if (left === null) return 1
            if (right === null) return -1
            return (left - right) * numeric.direction || byYearThenName(a, b)
        })
    }

    switch (filters.sort) {
        case "name_asc":
            return result.sort(byName)
        case "year_desc":
            return result.sort((a, b) => b.year - a.year || byName(a, b))
        default:
            return result.sort(byYearThenName)
    }
}

/**
 * How many cars each value of one list filter would show, with every other filter as it is now.
 * The filter's own selection is left out, so picking a second value of a group shows what it would add.
 */
export function facetCounts(
    cars: readonly Car[],
    filters: CarsFilters,
    searchText: (car: Car) => string,
    key: ListFilterKey,
    now?: number,
): Record<string, number> {
    const counts: Record<string, number> = {}
    for (const car of filterCars(cars, { ...filters, [key]: [] }, searchText, now)) {
        for (const value of LIST_FILTER_VALUES[key](car)) counts[value] = (counts[value] ?? 0) + 1
    }
    return counts
}
