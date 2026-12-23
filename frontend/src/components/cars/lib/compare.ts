import type { TFunction } from "i18next"
import { CARS } from "./cars-data"
import { CAR_COMPANIES } from "../constants"
import type { Car } from "../types"
import { powerToWeight } from "./filter-cars"
import { formatNumber } from "./format-number"

/** How many cars can be compared at once: more columns do not fit a phone screen. */
export const MAX_COMPARE_CARS = 3

const KNOWN_IDS: ReadonlySet<string> = new Set(CARS.map((car) => car.id))

/** Turns anything read from the device or the address into valid ids: known cars, each once, the first `MAX_COMPARE_CARS`. */
export function repairCompareIds(raw: unknown): string[] {
    const list = Array.isArray(raw) ? raw : typeof raw === "object" && raw !== null && "ids" in raw && Array.isArray(raw.ids) ? raw.ids : []
    const ids: string[] = []
    for (const id of list) if (typeof id === "string" && KNOWN_IDS.has(id) && !ids.includes(id)) ids.push(id)
    return ids.slice(0, MAX_COMPARE_CARS)
}

/** `?cars=a,b` for the address of the comparison page; nothing when no car is chosen. */
export const compareToSearch = (ids: readonly string[]): string => (ids.length > 0 ? `?cars=${ids.join(",")}` : "")

/** The cars of a shared comparison link, or `null` when the address has none. */
export function parseCompareFromSearch(search: string): string[] | null {
    const value = new URLSearchParams(search).get("cars")
    return value === null ? null : repairCompareIds(value.split(",").filter(Boolean))
}

/** The cars with these ids, in the order of the ids. */
export const carsByIds = (ids: readonly string[]): Car[] => ids.flatMap((id) => CARS.find((car) => car.id === id) ?? [])

export type CompareRow = {
    id: string
    label: string
    /** The text of the cell, or `null` when the car has no value for this row. */
    text: (car: Car) => string | null
    /** Rows of figures mark the best value: the highest or the lowest. */
    best?: { value: (car: Car) => number | null; prefer: "high" | "low" }
}

/** The rows of the comparison table. A row that no chosen car has a value for is left out by `visibleRows`. */
export function getCompareRows(t: TFunction<"cars">, locale: string): CompareRow[] {
    const n = (value: number) => formatNumber(value, locale)
    const optional = (value: number | undefined, key: string) => (value === undefined ? null : t(key, { value: n(value) }))
    return [
        { id: "company", label: t("company_label"), text: (car) => CAR_COMPANIES.find((company) => company.id === car.company)?.name ?? null },
        { id: "year", label: t("year_label"), text: (car) => n(car.year) },
        { id: "model", label: t("model_label"), text: (car) => car.model },
        {
            id: "price",
            label: t("price_label"),
            text: (car) => (car.priceUsd === undefined ? null : t("price_value", { value: formatNumber(car.priceUsd, locale, true) })),
            best: { value: (car) => car.priceUsd ?? null, prefer: "low" },
        },
        { id: "body", label: t("body_type_label"), text: (car) => t(`body_${car.body}`) },
        {
            id: "engine",
            label: t("engine_label"),
            text: (car) => (car.engine.cc > 0 ? t("engine_value", { cc: n(car.engine.cc), layout: t(`layout_${car.engine.layout}`) }) : t(`layout_${car.engine.layout}`)),
        },
        { id: "power", label: t("power_label"), text: (car) => t("power_value", { hp: n(car.hp) }), best: { value: (car) => car.hp, prefer: "high" } },
        { id: "torque", label: t("torque_label"), text: (car) => optional(car.torqueNm, "torque_value"), best: { value: (car) => car.torqueNm ?? null, prefer: "high" } },
        {
            id: "top_speed",
            label: t("top_speed_label"),
            text: (car) => optional(car.topSpeedKmh, "top_speed_value"),
            best: { value: (car) => car.topSpeedKmh ?? null, prefer: "high" },
        },
        {
            id: "acceleration",
            label: t("acceleration_label"),
            text: (car) => optional(car.zeroTo100, "acceleration_value"),
            best: { value: (car) => car.zeroTo100 ?? null, prefer: "low" },
        },
        { id: "weight", label: t("weight_label"), text: (car) => optional(car.weightKg, "weight_value"), best: { value: (car) => car.weightKg ?? null, prefer: "low" } },
        {
            id: "power_to_weight",
            label: t("power_to_weight_label"),
            text: (car) => {
                const perTonne = powerToWeight(car)
                return perTonne === null ? null : t("power_to_weight_value", { value: n(Math.round(perTonne)) })
            },
            best: { value: powerToWeight, prefer: "high" },
        },
        { id: "fuel", label: t("fuel_label"), text: (car) => t(`fuel_${car.fuel}`) },
        { id: "drivetrain", label: t("drivetrain_label"), text: (car) => t(`drive_${car.drivetrain}`) },
        { id: "transmission", label: t("transmission_label"), text: (car) => t(`gearbox_${car.transmission}`) },
        { id: "seats", label: t("seats_label"), text: (car) => n(car.seats) },
        { id: "segment", label: t("segment_label"), text: (car) => t(`segment_${car.segment}`) },
    ]
}

/** The rows that at least one of the cars has a value for. */
export const visibleRows = (rows: readonly CompareRow[], cars: readonly Car[]): CompareRow[] => rows.filter((row) => cars.some((car) => row.text(car) !== null))

/**
 * The ids of the cars with the best value of a row. Nothing is marked when fewer than two cars have the figure
 * or when they all have the same one (nothing stands out then).
 */
export function bestCarIds(row: CompareRow, cars: readonly Car[]): Set<string> {
    if (!row.best) return new Set()
    const values = cars.flatMap((car) => {
        const value = row.best?.value(car) ?? null
        return value === null ? [] : [{ id: car.id, value }]
    })
    if (values.length < 2) return new Set()
    const target = row.best.prefer === "high" ? Math.max(...values.map((item) => item.value)) : Math.min(...values.map((item) => item.value))
    const winners = values.filter((item) => item.value === target)
    return winners.length === values.length ? new Set() : new Set(winners.map((item) => item.id))
}
