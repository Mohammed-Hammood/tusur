import { DEFAULT_CARS_FILTERS } from "../constants"
import type { CarsFilters } from "../types"

/** Only the filters of the store, without its actions. */
export function pickFilters(state: CarsFilters): CarsFilters {
    return Object.fromEntries((Object.keys(DEFAULT_CARS_FILTERS) as (keyof CarsFilters)[]).map((key) => [key, state[key]])) as CarsFilters
}
