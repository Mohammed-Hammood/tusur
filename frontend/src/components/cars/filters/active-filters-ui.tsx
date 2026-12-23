"use client"

import { useTranslation } from "react-i18next"
import { formatNumber } from "../lib/format-number"
import { LIST_FILTER_KEYS } from "../constants"
import { useCarsFilters } from "../hooks/use-cars-filters"
import { isRangeActive } from "../lib/filter-cars"
import { useCarsFiltersStore } from "../store/cars-filters-store"
import type { CarCountryId, RangeFilterKey } from "../types"
import { CountryFlag } from "../company/country-flag-ui"
import { FilterChips, type FilterChipData } from "@/components/shared/filter-chips"
import { listFilterLabel } from "./filter-labels"

const EMPTY = { min: null, max: null } as const

/** Removable chips of the active filters and the Reset button. */
export function ActiveFilters() {
    const { t, i18n } = useTranslation("cars")
    const filters = useCarsFilters()
    const setSearch = useCarsFiltersStore((state) => state.setSearch)
    const toggle = useCarsFiltersStore((state) => state.toggle)
    const setRange = useCarsFiltersStore((state) => state.setRange)
    const setFlag = useCarsFiltersStore((state) => state.setFlag)
    const reset = useCarsFiltersStore((state) => state.reset)

    const rangeLabel = (key: RangeFilterKey, name: string) => {
        const { min, max } = filters[key]
        const from = min === null ? "" : formatNumber(min, i18n.language)
        const to = max === null ? "" : formatNumber(max, i18n.language)
        if (min !== null && max !== null) return t("range_chip_between", { name, from, to })
        return min !== null ? t("range_chip_from", { name, from }) : t("range_chip_to", { name, to })
    }

    const chips: FilterChipData[] = [
        ...(filters.search.trim() ? [{ key: "search", label: t("search_chip", { query: filters.search.trim() }), remove: () => setSearch("") }] : []),
        ...LIST_FILTER_KEYS.flatMap((key) =>
            filters[key].map((value) => {
                const label = listFilterLabel(t, key, value)
                return {
                    key: `${key}-${value}`,
                    label,
                    icon: key === "countries" ? <CountryFlag country={value as CarCountryId} /> : undefined,
                    remove: () => toggle(key, value as never),
                }
            }),
        ),
        ...(isRangeActive(filters.year) ? [{ key: "year", label: rangeLabel("year", t("year_chip_name")), remove: () => setRange("year", EMPTY) }] : []),
        ...(isRangeActive(filters.hp) ? [{ key: "hp", label: rangeLabel("hp", t("power_chip_name")), remove: () => setRange("hp", EMPTY) }] : []),
        ...(isRangeActive(filters.cc) ? [{ key: "cc", label: rangeLabel("cc", t("engine_chip_name")), remove: () => setRange("cc", EMPTY) }] : []),
        ...(isRangeActive(filters.price) ? [{ key: "price", label: rangeLabel("price", t("price_chip_name")), remove: () => setRange("price", EMPTY) }] : []),
        ...(filters.classic ? [{ key: "classic", label: t("classic_chip"), remove: () => setFlag("classic", false) }] : []),
        ...(filters.inProduction ? [{ key: "inProduction", label: t("in_production_chip"), remove: () => setFlag("inProduction", false) }] : []),
    ]

    return <FilterChips chips={chips} onReset={reset} />
}
