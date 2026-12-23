"use client"

import { RiSearchLine } from "react-icons/ri"
import { useState, type ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { Input } from "@/components/shared/shadcn-ui"
import { formatNumber } from "../lib/format-number"
import {
    CAR_BODIES,
    CAR_COMPANIES,
    CAR_DRIVETRAINS,
    CAR_ENGINE_LAYOUTS,
    CAR_FUELS,
    CAR_SEAT_GROUPS,
    CAR_SEGMENTS,
    CAR_TAGS,
    CAR_TRANSMISSIONS,
    MAX_SEARCH_LENGTH,
} from "../constants"
import { ViewToggle } from "../catalog/view-toggle-ui"
import { useCarsFilters } from "../hooks/use-cars-filters"
import { useFacetCounts } from "../hooks/use-facet-counts"
import { CATALOG } from "../lib/catalog-facts"
import { isRangeActive } from "../lib/filter-cars"
import { useCarsFiltersStore } from "../store/cars-filters-store"
import type { CarCountryId, CarSortId, FlagFilterKey, ListFilterKey } from "../types"
import { COMPANY_COUNTRIES } from "../lib/company-list"
import { ActiveFilters } from "./active-filters-ui"
import { listFilterLabel } from "./filter-labels"
import { RangeFilter } from "./range-filter-ui"
import { OptionSelect } from "@/components/shared/option-select"
import { PageSizeSelect } from "./page-size-select-ui"
import { SelectFilter } from "./select-filter-ui"
import { CountryFlag } from "../company/country-flag-ui"

const COMPANY_IDS = CAR_COMPANIES.map((company) => company.id)

export function FiltersCard({ count }: { count: number }) {
    const { t, i18n } = useTranslation("cars")
    const filters = useCarsFilters()
    const counts = useFacetCounts()
    const setSearch = useCarsFiltersStore((state) => state.setSearch)
    const setList = useCarsFiltersStore((state) => state.setList)
    const setRange = useCarsFiltersStore((state) => state.setRange)
    const setFlag = useCarsFiltersStore((state) => state.setFlag)
    const setSort = useCarsFiltersStore((state) => state.setSort)

    // The extra filters are folded away until the visitor opens them, or one of them is in use (a shared link, saved filters).
    const extraInUse =
        isRangeActive(filters.year) ||
        isRangeActive(filters.hp) ||
        isRangeActive(filters.cc) ||
        isRangeActive(filters.price) ||
        filters.classic ||
        filters.inProduction ||
        (["layouts", "fuels", "drivetrains", "transmissions", "segments", "seats", "tags"] as const).some((key) => filters[key].length > 0)
    const [chosenOpen, setChosenOpen] = useState<boolean | null>(null)
    const extraOpen = chosenOpen ?? extraInUse

    const pick = (key: ListFilterKey, label: string, options: readonly string[], iconOf?: (value: string) => ReactNode) => (
        <SelectFilter
            filter={key}
            label={label}
            options={options}
            selected={filters[key]}
            counts={counts[key]}
            labelOf={(value) => listFilterLabel(t, key, value)}
            iconOf={iconOf}
            onChange={(values) => setList(key, values as never)}
        />
    )

    const flag = (key: FlagFilterKey, label: string) => (
        <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={filters[key]} onChange={(event) => setFlag(key, event.target.checked)} className="size-4 accent-highlight" />
            {label}
        </label>
    )

    return (
        <CollapsibleSideCard title={t("filters_title")} label={t("filters_title")}>
            <div className="flex flex-col gap-4">
                <ViewToggle />
                <p role="status" className="text-sm font-medium">
                    {t("total_count", { total: formatNumber(count, i18n.language) })}
                </p>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="cars-search" className="text-sm font-medium">
                        {t("search_label")}
                    </label>
                    <div className="relative">
                        <RiSearchLine className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                        <Input
                            id="cars-search"
                            type="search"
                            value={filters.search}
                            maxLength={MAX_SEARCH_LENGTH}
                            placeholder={t("search_placeholder")}
                            onChange={(event) => setSearch(event.target.value)}
                            className="ps-9"
                        />
                    </div>
                </div>

                {pick("companies", t("company_label"), COMPANY_IDS)}
                {pick("countries", t("country_label"), COMPANY_COUNTRIES, (value) => <CountryFlag country={value as CarCountryId} />)}
                {pick("bodies", t("body_label"), CAR_BODIES)}

                <OptionSelect
                id="cars-sort"
                label={t("sort_label")}
                value={filters.sort}
                onChange={(value) => setSort(value as CarSortId)}
                options={CATALOG.sorts.map((id) => ({ value: id, label: t(`sort_${id}`) }))}
            />

                <PageSizeSelect id="cars-page-size" />

                <details open={extraOpen} onToggle={(event) => setChosenOpen(event.currentTarget.open)} className="group flex flex-col gap-4">
                    <summary className="cursor-pointer rounded-md text-sm font-medium focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
                        {t("more_filters")}
                    </summary>
                    <div className="mt-4 flex flex-col gap-4">
                        <RangeFilter legend={t("year_range_label")} limits={CATALOG.year} value={filters.year} onChange={(range) => setRange("year", range)} />
                        <RangeFilter legend={t("power_range_label")} limits={CATALOG.hp} value={filters.hp} onChange={(range) => setRange("hp", range)} />
                        <RangeFilter legend={t("engine_range_label")} limits={CATALOG.cc} value={filters.cc} onChange={(range) => setRange("cc", range)} />
                        {CATALOG.price.min !== null && (
                            <RangeFilter
                                legend={t("price_range_label")}
                                limits={CATALOG.price}
                                value={filters.price}
                                onChange={(range) => setRange("price", range)}
                            />
                        )}
                        {pick("fuels", t("fuel_label"), CAR_FUELS)}
                        {pick("layouts", t("layout_label"), CAR_ENGINE_LAYOUTS)}
                        {pick("drivetrains", t("drivetrain_label"), CAR_DRIVETRAINS)}
                        {pick("transmissions", t("transmission_label"), CAR_TRANSMISSIONS)}
                        {pick("segments", t("segment_label"), CAR_SEGMENTS)}
                        {pick("seats", t("seats_label"), CAR_SEAT_GROUPS)}
                        {pick("tags", t("tags_label"), CAR_TAGS)}
                        <div className="flex flex-col gap-2">
                            {flag("classic", t("classic_label"))}
                            {CATALOG.hasEndYear && flag("inProduction", t("in_production_label"))}
                        </div>
                    </div>
                </details>

                <ActiveFilters />
            </div>
        </CollapsibleSideCard>
    )
}
