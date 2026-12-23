import {
  DEFAULT_TECHNOLOGIES_FILTERS,
  LANGUAGE_EXECUTIONS,
  LANGUAGE_TYPINGS,
  MAX_SEARCH_LENGTH,
  TECHNOLOGY_CATEGORIES,
  TECHNOLOGY_COUNTRIES,
  TECHNOLOGY_PLATFORMS,
  TECHNOLOGY_PRICINGS,
  TECHNOLOGY_ERAS,
  TECHNOLOGY_PAGE_SIZES,
  TECHNOLOGY_SORTS,
  TECHNOLOGY_STATUSES,
  TECHNOLOGY_SOURCES,
} from "../constants";
import { FIELD_IDS } from "./fields";
import { LICENSE_FAMILIES } from "./licenses";
import type { TechnologiesFilters } from "../types";

function pickValid<T extends string>(value: unknown, allowed: readonly T[]): T[] {
  if (!Array.isArray(value)) return [];
  return allowed.filter((item) => value.includes(item));
}

/** Turns anything read back from the device into valid filters. */
export function repairTechnologiesFilters(raw: unknown): TechnologiesFilters {
  const data = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const sort = TECHNOLOGY_SORTS.find((item) => item === data.sort);

  return {
    search: typeof data.search === "string" ? data.search.slice(0, MAX_SEARCH_LENGTH) : "",
    fields: pickValid(data.fields, FIELD_IDS),
    categories: pickValid(data.categories, TECHNOLOGY_CATEGORIES),
    eras: pickValid(
      data.eras,
      TECHNOLOGY_ERAS.map((era) => era.id),
    ),
    sources: pickValid(data.sources, TECHNOLOGY_SOURCES),
    openSource: data.openSource === true,
    countries: pickValid(data.countries, TECHNOLOGY_COUNTRIES),
    platforms: pickValid(data.platforms, TECHNOLOGY_PLATFORMS),
    pricing: pickValid(data.pricing, TECHNOLOGY_PRICINGS),
    typing: pickValid(data.typing, LANGUAGE_TYPINGS),
    execution: pickValid(data.execution, LANGUAGE_EXECUTIONS),
    statuses: pickValid(data.statuses, TECHNOLOGY_STATUSES),
    licenses: pickValid(data.licenses, LICENSE_FAMILIES),
    sort: sort ?? DEFAULT_TECHNOLOGIES_FILTERS.sort,
    pageSize: TECHNOLOGY_PAGE_SIZES.find((size) => size === data.pageSize) ?? DEFAULT_TECHNOLOGIES_FILTERS.pageSize,
  };
}
