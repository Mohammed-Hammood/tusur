"use client"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { CATALOG } from "../lib/catalog-facts"
import { formatNumber } from "../lib/format-number"
import { SELECT_ALL, SELECT_MULTIPLE, selectionFromValue, selectValue } from "../lib/select-filter"
import type { ListFilterKey } from "../types"
import { OptionSelect } from "@/components/shared/option-select"

type SelectFilterProps = {
    filter: ListFilterKey
    label: string
    /** Every value the filter knows, in the order to show them. */
    options: readonly string[]
    selected: readonly string[]
    /** How many items each value would show; see `useFacetCounts`. */
    counts: Record<string, number>
    labelOf: (value: string) => string
    /** An icon shown before the text of a value, e.g. a country flag. */
    iconOf?: (value: string) => ReactNode
    /** Called with the new values of the filter: none for "All", otherwise the one chosen value. */
    onChange: (values: string[]) => void
    /** Values to offer instead of those that the cars have (the countries of the company view). */
    ignoreCatalog?: boolean
}

/** A select for one list filter. Values that no item has are left out; a value that would show nothing is disabled. */
export function SelectFilter({ filter, label, options, selected, counts, labelOf, iconOf, onChange, ignoreCatalog }: SelectFilterProps) {
    const { t, i18n } = useTranslation("cars")
    const available = ignoreCatalog ? options : options.filter((value) => CATALOG.values[filter].has(value))
    if (available.length < 2) return null

    const value = selectValue(selected)

    return (
        <OptionSelect
            id={`cars-filter-${filter}`}
            label={label}
            value={value}
            onChange={(next) => onChange(selectionFromValue(next))}
            options={[
                { value: SELECT_ALL, label: t("filter_all") },
                // a shared link can hold several values, which a select cannot pick itself: it shows "N selected" until one is chosen
                ...(value === SELECT_MULTIPLE ? [{ value: SELECT_MULTIPLE, label: t("filter_multiple", { total: formatNumber(selected.length, i18n.language) }), disabled: true }] : []),
                ...available.map((option) => {
                    const count = counts[option] ?? 0
                    return {
                        value: option,
                        label: `${labelOf(option)} (${formatNumber(count, i18n.language)})`,
                        icon: iconOf?.(option),
                        disabled: count === 0 && !selected.includes(option),
                    }
                }),
            ]}
        />
    )
}
