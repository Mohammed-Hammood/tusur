import { FILTER_KEYS } from "../constants";
import type { TechnologiesFilters } from "../types";

/** Only the filters of the store's state (what is saved and written in the address). */
export const pickFilters = (state: TechnologiesFilters): TechnologiesFilters =>
  Object.fromEntries(FILTER_KEYS.map((key) => [key, state[key]])) as TechnologiesFilters;
