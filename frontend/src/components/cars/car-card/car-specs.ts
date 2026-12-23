import type { TFunction } from "i18next"
import { formatNumber } from "../lib/format-number"
import { powerToWeight } from "../lib/filter-cars"
import { INFLATION_BASE_YEAR, priceInTodaysDollars } from "../lib/inflation"
import type { Car } from "../types"

export type SpecRow = { label: string; value: string }

/**
 * The facts of a car as label and value rows. The list shows the main ones; the detail page (`detailed`)
 * adds the rest. Optional figures appear only for the cars that have them.
 */
export function getSpecRows(car: Car, t: TFunction<"cars">, locale: string, detailed: boolean): SpecRow[] {
    const n = (value: number) => formatNumber(value, locale)

    const rows: SpecRow[] = [
        { label: t("year_label"), value: n(car.year) },
        { label: t("model_label"), value: car.model },
        ...(car.priceUsd !== undefined ? [{ label: t("price_label"), value: t("price_value", { value: formatNumber(car.priceUsd, locale, true) }) }] : []),
        { label: t("body_type_label"), value: t(`body_${car.body}`) },
        {
            label: t("engine_label"),
            value: car.engine.cc > 0 ? t("engine_value", { cc: n(car.engine.cc), layout: t(`layout_${car.engine.layout}`) }) : t(`layout_${car.engine.layout}`),
        },
        { label: t("power_label"), value: t("power_value", { hp: n(car.hp) }) },
        { label: t("fuel_label"), value: t(`fuel_${car.fuel}`) },
        { label: t("drivetrain_label"), value: t(`drive_${car.drivetrain}`) },
    ]

    if (!detailed) return rows

    rows.push(
        { label: t("transmission_label"), value: t(`gearbox_${car.transmission}`) },
        { label: t("seats_label"), value: n(car.seats) },
        { label: t("segment_label"), value: t(`segment_${car.segment}`) },
    )
    const today = car.priceUsd === undefined ? null : priceInTodaysDollars(car.priceUsd, car.year)
    if (today !== null)
        rows.push({ label: t("price_today_label", { year: n(INFLATION_BASE_YEAR) }), value: t("price_value", { value: formatNumber(today, locale, true) }) })
    if (car.priceLocal !== undefined) {
        rows.push({
            label: t("price_local_label"),
            value: t("price_local_value", { value: formatNumber(car.priceLocal.amount, locale, true), currency: t(`currency_${car.priceLocal.currency}`) }),
        })
    }
    if (car.endYear !== undefined) rows.push({ label: t("production_label"), value: t("production_value", { from: n(car.year), to: n(car.endYear) }) })
    if (car.torqueNm !== undefined) rows.push({ label: t("torque_label"), value: t("torque_value", { value: n(car.torqueNm) }) })
    if (car.topSpeedKmh !== undefined) rows.push({ label: t("top_speed_label"), value: t("top_speed_value", { value: n(car.topSpeedKmh) }) })
    if (car.zeroTo100 !== undefined) rows.push({ label: t("acceleration_label"), value: t("acceleration_value", { value: n(car.zeroTo100) }) })
    if (car.weightKg !== undefined) rows.push({ label: t("weight_label"), value: t("weight_value", { value: n(car.weightKg) }) })
    const perTonne = powerToWeight(car)
    if (perTonne !== null) rows.push({ label: t("power_to_weight_label"), value: t("power_to_weight_value", { value: n(Math.round(perTonne)) }) })
    return rows
}
