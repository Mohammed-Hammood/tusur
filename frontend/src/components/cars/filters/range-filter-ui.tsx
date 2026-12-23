"use client"

import { useId } from "react"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/shared/shadcn-ui"
import { formatNumber } from "../lib/format-number"
import { MAX_RANGE_VALUE } from "../constants"
import type { NumberRange } from "../types"

type RangeFilterProps = {
    legend: string
    /** The smallest and largest value in the data, shown as the placeholders. */
    limits: NumberRange
    value: NumberRange
    onChange: (range: NumberRange) => void
}

function parse(text: string): number | null {
    if (text.trim() === "") return null
    const number = Number(text)
    return Number.isFinite(number) && number >= 0 ? Math.min(Math.round(number), MAX_RANGE_VALUE) : null
}

/** Two number fields, "from" and "to". Either may stay empty. */
export function RangeFilter({ legend, limits, value, onChange }: RangeFilterProps) {
    const { t, i18n } = useTranslation("cars")
    const id = useId()
    const placeholder = (limit: number | null) => (limit === null ? "" : formatNumber(limit, i18n.language))

    return (
        <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-sm font-medium">{legend}</legend>
            <div className="grid grid-cols-2 gap-2">
                <div>
                    <label htmlFor={`${id}-min`} className="sr-only">
                        {t("range_from_label", { name: legend })}
                    </label>
                    <Input
                        id={`${id}-min`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={MAX_RANGE_VALUE}
                        value={value.min ?? ""}
                        placeholder={`${t("range_from")} ${placeholder(limits.min)}`.trim()}
                        onChange={(event) => onChange({ min: parse(event.target.value), max: value.max })}
                    />
                </div>
                <div>
                    <label htmlFor={`${id}-max`} className="sr-only">
                        {t("range_to_label", { name: legend })}
                    </label>
                    <Input
                        id={`${id}-max`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={MAX_RANGE_VALUE}
                        value={value.max ?? ""}
                        placeholder={`${t("range_to")} ${placeholder(limits.max)}`.trim()}
                        onChange={(event) => onChange({ min: value.min, max: parse(event.target.value) })}
                    />
                </div>
            </div>
        </fieldset>
    )
}
