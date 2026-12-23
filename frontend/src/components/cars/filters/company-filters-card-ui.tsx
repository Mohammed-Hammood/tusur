"use client"

import { RiSearchLine } from "react-icons/ri"
import { useTranslation } from "react-i18next"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { Input } from "@/components/shared/shadcn-ui"
import { formatNumber } from "../lib/format-number"
import { ViewToggle } from "../catalog/view-toggle-ui"
import { COMPANY_SORTS, DEFAULT_CARS_FILTERS, MAX_SEARCH_LENGTH } from "../constants"
import { useCarsFilters } from "../hooks/use-cars-filters"
import { isRangeActive } from "../lib/filter-cars"
import { COMPANY_COUNTRIES, COMPANY_ENTRIES } from "../lib/company-list"
import { span } from "../lib/catalog-facts"
import { useCarsFiltersStore } from "../store/cars-filters-store"
import type { CarCountryId, CompanySortId } from "../types"
import { CountryFlag } from "../company/country-flag-ui"
import { FilterChips, type FilterChipData } from "@/components/shared/filter-chips"
import { OptionSelect } from "@/components/shared/option-select"
import { PageSizeSelect } from "./page-size-select-ui"
import { SelectFilter } from "./select-filter-ui"
import { RangeFilter } from "./range-filter-ui"

const FOUNDED_LIMITS = span(COMPANY_ENTRIES.map((entry) => entry.company.founded))

/** Filters of the company list: search, country, founding year and sort. */
export function CompanyFiltersCard({ count, countryCounts }: { count: number; countryCounts: Record<string, number> }) {
    const { t, i18n } = useTranslation("cars")
    const filters = useCarsFilters()
    const setSearch = useCarsFiltersStore((state) => state.setSearch)
    const setCountries = useCarsFiltersStore((state) => state.setCountries)
    const setRange = useCarsFiltersStore((state) => state.setRange)
    const setCompanySort = useCarsFiltersStore((state) => state.setCompanySort)
    const reset = useCarsFiltersStore((state) => state.reset)
    const n = (value: number) => formatNumber(value, i18n.language)

    const chips: FilterChipData[] = [
        ...(filters.search.trim() ? [{ key: "search", label: t("search_chip", { query: filters.search.trim() }), remove: () => setSearch("") }] : []),
        ...filters.countries.map((country) => ({
            key: `country-${country}`,
            label: t(`country_${country}`),
            icon: <CountryFlag country={country} />,
            remove: () => setCountries(filters.countries.filter((item) => item !== country)),
        })),
        ...(isRangeActive(filters.founded)
            ? [
                  {
                      key: "founded",
                      label: (() => {
                          const { min, max } = filters.founded
                          const name = t("founded_chip_name")
                          if (min !== null && max !== null) return t("range_chip_between", { name, from: n(min), to: n(max) })
                          return min !== null ? t("range_chip_from", { name, from: n(min) }) : t("range_chip_to", { name, to: n(max ?? 0) })
                      })(),
                      remove: () => setRange("founded", DEFAULT_CARS_FILTERS.founded),
                  },
              ]
            : []),
    ]

    return (
        <CollapsibleSideCard title={t("filters_title")} label={t("filters_title")}>
            <div className="flex flex-col gap-4">
                <ViewToggle />
                <p role="status" className="text-sm font-medium">
                    {t("companies_total_count", { total: n(count) })}
                </p>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="companies-search" className="text-sm font-medium">
                        {t("search_label")}
                    </label>
                    <div className="relative">
                        <RiSearchLine className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                        <Input
                            id="companies-search"
                            type="search"
                            value={filters.search}
                            maxLength={MAX_SEARCH_LENGTH}
                            placeholder={t("companies_search_placeholder")}
                            onChange={(event) => setSearch(event.target.value)}
                            className="ps-9"
                        />
                    </div>
                </div>

                <SelectFilter
                filter="countries"
                label={t("country_label")}
                options={COMPANY_COUNTRIES}
                selected={filters.countries}
                counts={countryCounts}
                labelOf={(value) => t(`country_${value as CarCountryId}`)}
                iconOf={(value) => <CountryFlag country={value as CarCountryId} />}
                onChange={(values) => setCountries(values as CarCountryId[])}
                ignoreCatalog
            />

                <OptionSelect
                id="companies-sort"
                label={t("sort_label")}
                value={filters.companySort}
                onChange={(value) => setCompanySort(value as CompanySortId)}
                options={COMPANY_SORTS.map((id) => ({ value: id, label: t(`company_sort_${id}`) }))}
            />

                <PageSizeSelect id="companies-page-size" />

                <RangeFilter
                    legend={t("founded_range_label")}
                    limits={FOUNDED_LIMITS}
                    value={filters.founded}
                    onChange={(range) => setRange("founded", range)}
                />

                <FilterChips chips={chips} onReset={reset} />
            </div>
        </CollapsibleSideCard>
    )
}
