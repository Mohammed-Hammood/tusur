import { CAR_SORTS } from "../constants"
import type { Car, CarSortId, ListFilterKey, NumberRange } from "../types"
import { CARS } from "./cars-data"
import { LIST_FILTER_VALUES, powerToWeight } from "./filter-cars"

/** What the data can offer: the limits for the ranges, and which optional filters and sorts have data behind them. */
export type CatalogFacts = {
    year: NumberRange
    hp: NumberRange
    /** Engine size of the combustion engines. */
    cc: NumberRange
    /** Launch prices in US dollars. */
    price: NumberRange
    hasEndYear: boolean
    sorts: readonly CarSortId[]
    /** Per list filter, the values that at least one car has. */
    values: Record<ListFilterKey, ReadonlySet<string>>
}

export const span = (numbers: number[]): NumberRange =>
    numbers.length > 0 ? { min: Math.min(...numbers), max: Math.max(...numbers) } : { min: null, max: null }

const SORT_NEEDS: Partial<Record<CarSortId, (car: Car) => boolean>> = {
    price_asc: (car) => car.priceUsd !== undefined,
    price_desc: (car) => car.priceUsd !== undefined,
    torque_desc: (car) => car.torqueNm !== undefined,
    top_speed_desc: (car) => car.topSpeedKmh !== undefined,
    acceleration_asc: (car) => car.zeroTo100 !== undefined,
    power_to_weight_desc: (car) => powerToWeight(car) !== null,
}

export function getCatalogFacts(cars: readonly Car[]): CatalogFacts {
    const values = {} as Record<ListFilterKey, Set<string>>
    for (const key of Object.keys(LIST_FILTER_VALUES) as ListFilterKey[]) {
        values[key] = new Set(cars.flatMap((car) => LIST_FILTER_VALUES[key](car)))
    }
    return {
        year: span(cars.map((car) => car.year)),
        hp: span(cars.map((car) => car.hp)),
        cc: span(cars.filter((car) => car.engine.cc > 0).map((car) => car.engine.cc)),
        price: span(cars.flatMap((car) => (car.priceUsd === undefined ? [] : [car.priceUsd]))),
        hasEndYear: cars.some((car) => car.endYear !== undefined),
        sorts: CAR_SORTS.filter((sort) => {
            const needs = SORT_NEEDS[sort]
            return !needs || cars.some(needs)
        }),
        values,
    }
}

export const CATALOG: CatalogFacts = getCatalogFacts(CARS)
