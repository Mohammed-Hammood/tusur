import { DEFAULT_TECHNOLOGIES_FILTERS, MAX_SEARCH_LENGTH } from "../constants";
import type { TechnologiesFilters } from "../types";
import { repairTechnologiesFilters } from "./saved-filters";

const PARAMS = ["q", "field", "category", "era", "source", "license", "country", "platform", "pricing", "typing", "runs", "status", "license_type", "sort", "limit"] as const;

const list = (value: string | null) => (value ? value.split(",").filter(Boolean) : []);

/** Filters from a query string, or null when it holds none. Unknown values are dropped. */
export function parseFiltersFromSearch(search: string): TechnologiesFilters | null {
  const params = new URLSearchParams(search);
  if (!PARAMS.some((name) => params.has(name))) return null;

  return repairTechnologiesFilters({
    search: (params.get("q") ?? "").slice(0, MAX_SEARCH_LENGTH),
    fields: list(params.get("field")),
    categories: list(params.get("category")),
    eras: list(params.get("era")),
    sources: list(params.get("source")),
    openSource: params.get("license") === "open",
    countries: list(params.get("country")),
    platforms: list(params.get("platform")),
    pricing: list(params.get("pricing")),
    typing: list(params.get("typing")),
    execution: list(params.get("runs")),
    statuses: list(params.get("status")),
    licenses: list(params.get("license_type")),
    sort: params.get("sort") ?? undefined,
    pageSize: Number(params.get("limit")),
  });
}

/** The page of a query string (1 when it has none or a wrong one). */
export function parsePageFromSearch(search: string): number {
  const page = Number(new URLSearchParams(search).get("page"));
  return Number.isInteger(page) && page >= 1 && page <= 10_000 ? page : 1;
}

/** Query string (with the leading `?`, or an empty string) that holds only the non-default filters, and the page when it is not the first. */
export function filtersToSearch(filters: TechnologiesFilters, page = 1): string {
  const params = new URLSearchParams();
  const query = filters.search.trim();
  if (query) params.set("q", query);
  if (filters.fields.length > 0) params.set("field", filters.fields.join(","));
  if (filters.categories.length > 0) params.set("category", filters.categories.join(","));
  if (filters.eras.length > 0) params.set("era", filters.eras.join(","));
  if (filters.sources.length > 0) params.set("source", filters.sources.join(","));
  if (filters.openSource) params.set("license", "open");
  if (filters.countries.length > 0) params.set("country", filters.countries.join(","));
  if (filters.platforms.length > 0) params.set("platform", filters.platforms.join(","));
  if (filters.pricing.length > 0) params.set("pricing", filters.pricing.join(","));
  if (filters.typing.length > 0) params.set("typing", filters.typing.join(","));
  if (filters.execution.length > 0) params.set("runs", filters.execution.join(","));
  if (filters.statuses.length > 0) params.set("status", filters.statuses.join(","));
  if (filters.licenses.length > 0) params.set("license_type", filters.licenses.join(","));
  if (filters.sort !== DEFAULT_TECHNOLOGIES_FILTERS.sort) params.set("sort", filters.sort);
  if (filters.pageSize !== DEFAULT_TECHNOLOGIES_FILTERS.pageSize) params.set("limit", String(filters.pageSize));
  if (page > 1) params.set("page", String(page));
  const text = params.toString();
  return text ? `?${text}` : "";
}
