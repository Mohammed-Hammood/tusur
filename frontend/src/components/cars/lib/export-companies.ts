import type { TFunction } from "i18next"
import { CAR_COMPANIES } from "../constants"
import { formatNumber } from "./format-number"
import type { CarExportFormat } from "../types"
import type { CompanyEntry } from "./company-list"
import { toCsvTable, toHtmlTable, toJsonLines, toMarkdownTable, toTsvTable } from "./export-tabular"

/** One company as a flat record with stable English keys and raw values, for JSON, JSON Lines, CSV and TSV. */
export type CompanyExportRecord = {
    id: string
    name: string
    /** Country code, as in the data (`de`, `jp`, `us`). */
    country: string
    headquarters: string
    founded: number
    /** Number of its cars in the catalog. */
    models: number
    firstModelYear: number | null
    lastModelYear: number | null
    website: string
}

/** Column order of the CSV and TSV files. */
export const COMPANY_EXPORT_COLUMNS = [
    "id",
    "name",
    "country",
    "headquarters",
    "founded",
    "models",
    "firstModelYear",
    "lastModelYear",
    "website",
] as const satisfies readonly (keyof CompanyExportRecord)[]

export const COMPANY_FILE_BASENAME = "companies"

/** The files for programs always use the English headquarters. */
const englishHeadquarters = (id: string) => CAR_COMPANIES.find((company) => company.id === id)?.headquarters ?? ""

export function toCompanyRecord({ company, models, years }: CompanyEntry): CompanyExportRecord {
    return {
        id: company.id,
        name: company.name,
        country: company.country,
        headquarters: englishHeadquarters(company.id),
        founded: company.founded,
        models,
        firstModelYear: years.min,
        lastModelYear: years.max,
        website: company.website,
    }
}

const rows = (companies: readonly CompanyEntry[]) => companies.map(toCompanyRecord).map((record) => COMPANY_EXPORT_COLUMNS.map((column) => record[column]))

/** The columns of the Markdown table and the HTML page: translated headers and values, the digits of the language. */
function textTable(companies: readonly CompanyEntry[], t: TFunction<"cars">, locale: string): { header: string[]; rows: string[][] } {
    const n = (value: number) => formatNumber(value, locale)
    const columns: { header: string; value: (entry: CompanyEntry) => string }[] = [
        { header: t("export_column_name"), value: ({ company }) => company.name },
        { header: t("country_label"), value: ({ company }) => t(`country_${company.country}`) },
        { header: t("headquarters_label"), value: ({ company }) => t(`hq_${company.id}`) },
        { header: t("founded_label"), value: ({ company }) => n(company.founded) },
        { header: t("company_models_in_catalog"), value: ({ models }) => n(models) },
        {
            header: t("models_span_label"),
            value: ({ years }) => (years.min !== null && years.max !== null ? t("production_value", { from: n(years.min), to: n(years.max) }) : ""),
        },
        { header: t("visit_website"), value: ({ company }) => company.website },
    ]
    return { header: columns.map((column) => column.header), rows: companies.map((entry) => columns.map((column) => column.value(entry))) }
}

/** The text of the chosen format. Only the Markdown table and the HTML page need the translator and the language. */
export function serializeCompanies(companies: readonly CompanyEntry[], format: CarExportFormat, t: TFunction<"cars">, locale: string): string {
    switch (format) {
        case "json":
            return `${JSON.stringify(companies.map(toCompanyRecord), null, 2)}\n`
        case "jsonl":
            return toJsonLines(companies.map(toCompanyRecord))
        case "csv":
            return toCsvTable(COMPANY_EXPORT_COLUMNS, rows(companies))
        case "tsv":
            return toTsvTable(COMPANY_EXPORT_COLUMNS, rows(companies))
        case "md": {
            const table = textTable(companies, t, locale)
            return toMarkdownTable(table.header, table.rows)
        }
        case "html": {
            const table = textTable(companies, t, locale)
            return toHtmlTable(t("view_companies"), table.header, table.rows, locale)
        }
    }
}
