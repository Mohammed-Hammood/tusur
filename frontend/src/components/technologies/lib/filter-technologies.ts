import { categoriesOf } from "./categories";
import { FIELDS } from "./fields";
import { licenseFamiliesOf } from "./licenses";
import { TECHNOLOGY_CATEGORIES, TECHNOLOGY_ERAS } from "../constants";
import type { TechnologiesFilters, Technology } from "../types";

/** Source-available licenses that are not OSI-approved open source. */
const NOT_OPEN = ["SSPL-1.0", "BUSL-1.1"];
export const isOpenSource = ({ license }: Technology) => license !== undefined && !NOT_OPEN.includes(license);

/** The pricing that is set, or "free" for open source; undefined when it is not known. */
export const pricingOf = (technology: Technology) => technology.pricing ?? (isOpenSource(technology) ? "free" : undefined);

/** Active unless a status is set. */
export const statusOf = (technology: Technology) => technology.status ?? "active";

/** Keeps the technologies whose value is one of the chosen ones (all of them when none is chosen). */
const matches = <T,>(chosen: readonly T[], values: readonly T[] | T | undefined) =>
  chosen.length === 0 || (Array.isArray(values) ? values : values === undefined ? [] : [values]).some((value) => chosen.includes(value));

/** Applies the filters and the sort order. `searchText` returns everything that search should match. */
export function filterTechnologies(
  technologies: readonly Technology[],
  filters: TechnologiesFilters,
  searchText: (technology: Technology) => string,
): Technology[] {
  const query = filters.search.trim().toLowerCase();
  const words = query.split(/\s+/).filter(Boolean);
  const eras = TECHNOLOGY_ERAS.filter((era) => filters.eras.includes(era.id));

  const result = technologies.filter((technology) => {
    if (
      filters.fields.length > 0 &&
      !filters.fields.some((id) => (FIELDS[id] as readonly string[]).includes(technology.id))
    ) {
      return false;
    }
    if (filters.categories.length > 0 && !categoriesOf(technology).some((id) => filters.categories.includes(id))) return false;
    if (
      eras.length > 0 &&
      !eras.some(
        (era) => technology.year >= (era.min ?? -Infinity) && technology.year <= (era.max ?? Infinity),
      )
    ) {
      return false;
    }
    if (
      filters.sources.length > 0 &&
      !technology.repositories?.some((repository) => filters.sources.includes(repository.platform))
    ) {
      return false;
    }
    if (filters.openSource && !isOpenSource(technology)) return false;
    if (filters.countries.length > 0 && !(technology.country && filters.countries.includes(technology.country))) {
      return false;
    }
    if (!matches(filters.platforms, technology.platforms)) return false;
    if (!matches(filters.pricing, pricingOf(technology))) return false;
    if (!matches(filters.typing, technology.typing)) return false;
    if (!matches(filters.execution, technology.execution)) return false;
    if (!matches(filters.statuses, statusOf(technology))) return false;
    if (!matches(filters.licenses, licenseFamiliesOf(technology.license))) return false;
    if (words.length === 0) return true;
    const text = searchText(technology).toLowerCase();
    return words.every((word) => text.includes(word));
  });

  const categoryIndex = (technology: Technology) => TECHNOLOGY_CATEGORIES.indexOf(technology.category);
  const byName = (a: Technology, b: Technology) => a.name.localeCompare(b.name, "en");

  switch (filters.sort) {
    case "name_asc":
      return result.sort(byName);
    case "year_asc":
      return result.sort((a, b) => a.year - b.year || byName(a, b));
    case "year_desc":
      return result.sort((a, b) => b.year - a.year || byName(a, b));
    default:
      return result.sort((a, b) => categoryIndex(a) - categoryIndex(b));
  }
}
