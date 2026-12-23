import type { Car } from "../types"

/** Other cars of the same company with the same model or chassis code, for example the other versions of one generation. */
export function getRelatedCars(cars: readonly Car[], car: Car): Car[] {
    return cars
        .filter((item) => item.id !== car.id && item.company === car.company && item.model === car.model)
        .sort((a, b) => a.year - b.year || a.name.localeCompare(b.name, "en"))
}

/** The cars of the same company whose first year is closest to this car's, nearest first. */
export function getNearbyCars(cars: readonly Car[], car: Car, limit: number): Car[] {
    return cars
        .filter((item) => item.id !== car.id && item.company === car.company)
        .sort((a, b) => Math.abs(a.year - car.year) - Math.abs(b.year - car.year) || a.year - b.year || a.name.localeCompare(b.name, "en"))
        .slice(0, limit)
}
