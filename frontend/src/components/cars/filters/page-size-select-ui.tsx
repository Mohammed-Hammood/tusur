"use client"
import { useTranslation } from "react-i18next"
import { CAR_PAGE_SIZES } from "../constants"
import { useCarsFilters } from "../hooks/use-cars-filters"
import { useCarsFiltersStore } from "../store/cars-filters-store"
import type { CarPageSize } from "../types"
import { OptionSelect } from "@/components/shared/option-select"

const OPTIONS = CAR_PAGE_SIZES.map((size) => ({ value: String(size), label: String(size) }))

/** How many cars or companies one page shows. */
export function PageSizeSelect({ id }: { id: string }) {
    const { t } = useTranslation("cars")
    const { pageSize } = useCarsFilters()
    const setPageSize = useCarsFiltersStore((state) => state.setPageSize)
    return <OptionSelect id={id} label={t("per_page_label")} value={String(pageSize)} onChange={(value) => setPageSize(Number(value) as CarPageSize)} options={OPTIONS} />
}
