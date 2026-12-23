import { UNIT_DEFS } from "./units"

export * from "./units"

/** Total number of units, shown on the page. */
export const UNITS_COUNT = UNIT_DEFS.reduce((sum, category) => sum + category.units.length, 0)
