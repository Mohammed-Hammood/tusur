import type { TFunction } from "i18next"
import { formatNumber } from "./format-number"
import { CAR_COMPANIES, CAR_EXPORT_FORMATS } from "../constants"
import type { Car, CarExportFormat } from "../types"
import { toCsvTable, toHtmlTable, toJsonLines, toMarkdownTable, toTsvTable } from "./export-tabular"
import { powerToWeight } from "./filter-cars"
import { priceInTodaysDollars } from "./inflation"

/** One car as a flat record with stable English keys and raw values, for JSON, CSV and TSV. An absent optional figure is `null`. */
export type CarExportRecord = {
    id: string
    name: string
    company: string
    model: string
    year: number
    endYear: number | null
    body: string
    engineCc: number
    engineLayout: string
    hp: number
    fuel: string
    drivetrain: string
    transmission: string
    seats: number
    segment: string
    priceUsd: number | null
    priceUsdToday: number | null
    priceLocalAmount: number | null
    priceLocalCurrency: string | null
    tags: string[]
    torqueNm: number | null
    topSpeedKmh: number | null
    zeroTo100: number | null
    weightKg: number | null
    powerToWeightHpPerTonne: number | null
    source: string | null
}

/** Column order of the CSV and TSV files. `tags` is joined with `|` in a single cell. */
export const EXPORT_COLUMNS = [
    "id",
    "name",
    "company",
    "model",
    "year",
    "endYear",
    "body",
    "engineCc",
    "engineLayout",
    "hp",
    "fuel",
    "drivetrain",
    "transmission",
    "seats",
    "segment",
    "priceUsd",
    "priceUsdToday",
    "priceLocalAmount",
    "priceLocalCurrency",
    "tags",
    "torqueNm",
    "topSpeedKmh",
    "zeroTo100",
    "weightKg",
    "powerToWeightHpPerTonne",
    "source",
] as const satisfies readonly (keyof CarExportRecord)[]

export function toExportRecord(car: Car): CarExportRecord {
    const perTonne = powerToWeight(car)
    return {
        id: car.id,
        name: car.name,
        company: CAR_COMPANIES.find((company) => company.id === car.company)?.name ?? car.company,
        model: car.model,
        year: car.year,
        endYear: car.endYear ?? null,
        body: car.body,
        engineCc: car.engine.cc,
        engineLayout: car.engine.layout,
        hp: car.hp,
        fuel: car.fuel,
        drivetrain: car.drivetrain,
        transmission: car.transmission,
        seats: car.seats,
        segment: car.segment,
        priceUsd: car.priceUsd ?? null,
        priceUsdToday: car.priceUsd === undefined ? null : priceInTodaysDollars(car.priceUsd, car.year),
        priceLocalAmount: car.priceLocal?.amount ?? null,
        priceLocalCurrency: car.priceLocal?.currency.toUpperCase() ?? null,
        tags: car.tags ?? [],
        torqueNm: car.torqueNm ?? null,
        topSpeedKmh: car.topSpeedKmh ?? null,
        zeroTo100: car.zeroTo100 ?? null,
        weightKg: car.weightKg ?? null,
        powerToWeightHpPerTonne: perTonne === null ? null : Math.round(perTonne),
        source: car.source ?? null,
    }
}

export function toJson(cars: readonly Car[]): string {
    return `${JSON.stringify(cars.map(toExportRecord), null, 2)}\n`
}

const exportRows = (cars: readonly Car[]) => cars.map(toExportRecord).map((record) => EXPORT_COLUMNS.map((column) => record[column]))

export const toCsv = (cars: readonly Car[]): string => toCsvTable(EXPORT_COLUMNS, exportRows(cars))

export const toTsv = (cars: readonly Car[]): string => toTsvTable(EXPORT_COLUMNS, exportRows(cars))

export const toJsonl = (cars: readonly Car[]): string => toJsonLines(cars.map(toExportRecord))

/** The columns of the Markdown table and the HTML page: translated headers and values, the digits of the language. */
function textTable(cars: readonly Car[], t: TFunction<"cars">, locale: string): { header: string[]; rows: string[][] } {
    const n = (value: number) => formatNumber(value, locale)
    const columns: { header: string; value: (car: Car) => string }[] = [
        { header: t("export_column_name"), value: (car) => car.name },
        { header: t("company_label"), value: (car) => CAR_COMPANIES.find((company) => company.id === car.company)?.name ?? car.company },
        { header: t("model_label"), value: (car) => car.model },
        { header: t("year_label"), value: (car) => n(car.year) },
        { header: t("price_label"), value: (car) => (car.priceUsd === undefined ? "" : t("price_value", { value: formatNumber(car.priceUsd, locale, true) })) },
        { header: t("body_type_label"), value: (car) => t(`body_${car.body}`) },
        {
            header: t("engine_label"),
            value: (car) =>
                car.engine.cc > 0 ? t("engine_value", { cc: n(car.engine.cc), layout: t(`layout_${car.engine.layout}`) }) : t(`layout_${car.engine.layout}`),
        },
        { header: t("power_label"), value: (car) => t("power_value", { hp: n(car.hp) }) },
        { header: t("fuel_label"), value: (car) => t(`fuel_${car.fuel}`) },
        { header: t("drivetrain_label"), value: (car) => t(`drive_${car.drivetrain}`) },
        { header: t("transmission_label"), value: (car) => t(`gearbox_${car.transmission}`) },
        { header: t("seats_label"), value: (car) => n(car.seats) },
        { header: t("segment_label"), value: (car) => t(`segment_${car.segment}`) },
    ]

    return { header: columns.map((column) => column.header), rows: cars.map((car) => columns.map((column) => column.value(car))) }
}

/** A table in the language of the page. */
export function toMarkdown(cars: readonly Car[], t: TFunction<"cars">, locale: string): string {
    const { header, rows } = textTable(cars, t, locale)
    return toMarkdownTable(header, rows)
}

/** A standalone web page with the table, in the language and direction of the page. */
export function toHtml(cars: readonly Car[], t: TFunction<"cars">, locale: string): string {
    const { header, rows } = textTable(cars, t, locale)
    return toHtmlTable(t("view_cars"), header, rows, locale)
}

export const EXPORT_FILE_TYPES: Record<CarExportFormat, { extension: string; mime: string }> = {
    json: { extension: "json", mime: "application/json" },
    jsonl: { extension: "jsonl", mime: "application/x-ndjson" },
    csv: { extension: "csv", mime: "text/csv" },
    tsv: { extension: "tsv", mime: "text/tab-separated-values" },
    md: { extension: "md", mime: "text/markdown" },
    html: { extension: "html", mime: "text/html" },
}

export const EXPORT_FILE_BASENAME = "cars"

export function exportFileName(format: CarExportFormat, baseName: string = EXPORT_FILE_BASENAME): string {
    return `${baseName}.${EXPORT_FILE_TYPES[format].extension}`
}

/** The text of the chosen format. Only the Markdown table needs the translator and the language. */
export function serializeCars(cars: readonly Car[], format: CarExportFormat, t: TFunction<"cars">, locale: string): string {
    switch (format) {
        case "json":
            return toJson(cars)
        case "jsonl":
            return toJsonl(cars)
        case "csv":
            return toCsv(cars)
        case "tsv":
            return toTsv(cars)
        case "md":
            return toMarkdown(cars, t, locale)
        case "html":
            return toHtml(cars, t, locale)
    }
}

export const isExportFormat = (value: string): value is CarExportFormat => (CAR_EXPORT_FORMATS as readonly string[]).includes(value)
