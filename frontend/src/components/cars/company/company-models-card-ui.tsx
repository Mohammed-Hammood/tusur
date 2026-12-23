"use client"

import { useTranslation } from "react-i18next"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { formatNumber } from "../lib/format-number"
import { OptionSelect } from "@/components/shared/option-select"
import type { CarSortId } from "../types"

type CompanyModelsCardProps = {
    count: number
    sort: CarSortId
    /** The orders to offer: only those that the models have data for. */
    sorts: readonly CarSortId[]
    onSortChange: (sort: CarSortId) => void
}

/** The list control of the company page: how many models there are and in which order they are shown. */
export function CompanyModelsCard({ count, sort, sorts, onSortChange }: CompanyModelsCardProps) {
    const { t, i18n } = useTranslation("cars")

    return (
        <CollapsibleSideCard title={t("company_models_title")} label={t("company_models_title")}>
            <div className="flex flex-col gap-4">
                <p role="status" className="text-sm font-medium">
                    {t("company_models_count", { total: formatNumber(count, i18n.language) })}
                </p>
                <OptionSelect
                    id="company-sort"
                    label={t("sort_label")}
                    value={sort}
                    onChange={(value) => onSortChange(value as CarSortId)}
                    options={sorts.map((id) => ({ value: id, label: t(`sort_${id}`) }))}
                />
            </div>
        </CollapsibleSideCard>
    )
}
