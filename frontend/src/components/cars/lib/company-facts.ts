import { CAR_BODIES, CAR_FUELS } from "../constants"
import type { Car, CarBodyId, CarFuel, NumberRange } from "../types"
import { span } from "./catalog-facts"

/** Figures about the models of one company, for its page. Optional ones are `null` when no model has the data. */
export type CompanyFacts = {
    count: number
    /** First year of production of the oldest and the newest model. */
    years: NumberRange
    hp: NumberRange
    /** Launch prices in US dollars. */
    price: NumberRange
    oldest: Car | null
    newest: Car | null
    mostPowerful: Car | null
    /** Highest top speed, among the models that have the figure. */
    fastest: Car | null
    /** Shortest 0-100 km/h time, among the models that have the figure. */
    quickest: Car | null
    /** Body types and fuels the company has, the most common first. */
    bodies: CarBodyId[]
    fuels: CarFuel[]
}

const byName = (a: Car, b: Car) => a.name.localeCompare(b.name, "en")

/** The first car in the order of `compare`, or null. The name settles a tie, so the result never depends on the order of the data. */
function best(cars: readonly Car[], compare: (a: Car, b: Car) => number): Car | null {
    return [...cars].sort((a, b) => compare(a, b) || byName(a, b))[0] ?? null
}

/** Values by how many cars have them (most first); equal counts keep the order of `order`. */
function rankByCount<T extends string>(values: readonly T[], order: readonly T[]): T[] {
    const counts = new Map<T, number>()
    for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
    return [...counts.keys()].sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || order.indexOf(a) - order.indexOf(b))
}

export function getCompanyFacts(cars: readonly Car[]): CompanyFacts {
    return {
        count: cars.length,
        years: span(cars.map((car) => car.year)),
        hp: span(cars.map((car) => car.hp)),
        price: span(cars.flatMap((car) => (car.priceUsd === undefined ? [] : [car.priceUsd]))),
        oldest: best(cars, (a, b) => a.year - b.year),
        newest: best(cars, (a, b) => b.year - a.year),
        mostPowerful: best(cars, (a, b) => b.hp - a.hp || a.year - b.year),
        fastest: best(
            cars.filter((car) => car.topSpeedKmh !== undefined),
            (a, b) => (b.topSpeedKmh ?? 0) - (a.topSpeedKmh ?? 0) || a.year - b.year,
        ),
        quickest: best(
            cars.filter((car) => car.zeroTo100 !== undefined),
            (a, b) => (a.zeroTo100 ?? 0) - (b.zeroTo100 ?? 0) || a.year - b.year,
        ),
        bodies: rankByCount(
            cars.map((car) => car.body),
            CAR_BODIES,
        ),
        fuels: rankByCount(
            cars.map((car) => car.fuel),
            CAR_FUELS,
        ),
    }
}
