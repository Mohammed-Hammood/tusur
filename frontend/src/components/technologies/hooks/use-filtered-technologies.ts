"use client"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { useShallow } from "zustand/react/shallow"
import { REPOSITORY_PLATFORM_NAMES } from "../constants"
import { TECHNOLOGY_ALIASES } from "../lib/aliases"
import { categoriesOf } from "../lib/categories"
import { filterTechnologies } from "../lib/filter-technologies"
import { pickFilters } from "../lib/pick-filters"
import { TECHNOLOGIES, technologyById } from "../lib/technologies-data"
import { useTechnologiesFiltersStore } from "../store/technologies-filters-store"

/** The technologies that match the current filters. Search covers the name, the maker and the translated texts. */
export function useFilteredTechnologies() {
    const { t } = useTranslation("technologies")
    const filters = useTechnologiesFiltersStore(useShallow(pickFilters))

    return useMemo(
        () =>
            filterTechnologies(TECHNOLOGIES, filters, (technology) =>
                [
                    technology.name,
                    t(`tech_${technology.id}_what`),
                    t(`tech_${technology.id}_used_for`),
                    ...categoriesOf(technology).map((id) => t(`category_${id}`)),
                    technology.license ?? "",
                    technology.country ? t(`country_${technology.country}`) : "",
                    technology.maker ? (technologyById(technology.maker)?.name ?? "") : "",
                    ...(TECHNOLOGY_ALIASES[technology.id] ?? []),
                    ...(technology.repositories ?? []).map((repository) => REPOSITORY_PLATFORM_NAMES[repository.platform]),
                ].join(" "),
            ),
        [t, filters],
    )
}
