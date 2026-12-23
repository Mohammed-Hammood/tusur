import { categoriesOf } from "./categories"
import { statusOf } from "./filter-technologies"
import { technologyById } from "./technologies-data"
import type { Technology } from "../types"

export type ExportFormat = "json" | "csv" | "md"

/** The formats offered by the control panel: full data, a spreadsheet, a table for notes and READMEs. */
export const EXPORT_FORMATS: readonly ExportFormat[] = ["json", "csv", "md"]

const MIME_TYPES: Record<ExportFormat, string> = {
    json: "application/json;charset=utf-8",
    csv: "text/csv;charset=utf-8",
    md: "text/markdown;charset=utf-8",
}

/** Translates a key of the technologies namespace. */
type Translate = (key: string) => string

/** One technology as a flat row: ids stay as they are, the texts are in the current language. */
export type ExportRow = {
    id: string
    name: string
    categories: string[]
    year: number
    website: string
    what: string
    used_for: string
    license: string
    country: string
    maker: string
    platforms: string[]
    pricing: string
    repositories: string[]
    status: string
    end_year: number | null
}

export const toExportRow = (technology: Technology, t: Translate): ExportRow => ({
    id: technology.id,
    name: technology.name,
    categories: categoriesOf(technology).map((id) => t(`category_${id}`)),
    year: technology.year,
    website: technology.website,
    what: t(`tech_${technology.id}_what`),
    used_for: t(`tech_${technology.id}_used_for`),
    license: technology.license ?? "",
    country: technology.country ? t(`country_${technology.country}`) : "",
    maker: technology.maker ? (technologyById(technology.maker)?.name ?? "") : "",
    platforms: (technology.platforms ?? []).map((id) => t(`platform_${id}`)),
    pricing: technology.pricing ? t(`pricing_${technology.pricing}`) : "",
    repositories: (technology.repositories ?? []).map((repository) => repository.url),
    status: t(`status_${statusOf(technology)}`),
    end_year: technology.endYear ?? null,
})

const COLUMNS = ["id", "name", "categories", "year", "website", "what", "used_for", "license", "country", "maker", "platforms", "pricing", "status", "end_year", "repositories"] as const

const cellText = (value: ExportRow[keyof ExportRow], separator: string): string =>
    Array.isArray(value) ? value.join(separator) : String(value ?? "")

/** A CSV cell: quoted when needed, and a leading = + - @ is escaped so spreadsheets never run it as a formula. */
const csvCell = (text: string): string => {
    const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

const mdCell = (text: string): string => text.replace(/\|/g, "\\|").replace(/\r?\n/g, " ")

/** The file contents of the rows in the given format. `headers` are the translated column titles of the Markdown table. */
export function serializeTechnologies(rows: readonly ExportRow[], format: ExportFormat, headers: Record<string, string> = {}): string {
    if (format === "json") return JSON.stringify(rows, null, 2)
    if (format === "csv") {
        const lines = [COLUMNS.join(","), ...rows.map((row) => COLUMNS.map((column) => csvCell(cellText(row[column], "; "))).join(","))]
        // the byte order mark makes Excel read the file as UTF-8 (Arabic, Persian and Russian texts)
        return `﻿${lines.join("\r\n")}\r\n`
    }
    const columns = ["name", "categories", "year", "what", "website"] as const
    const title = (column: string) => mdCell(headers[column] ?? column)
    return [
        `| ${columns.map(title).join(" | ")} |`,
        `| ${columns.map(() => "---").join(" | ")} |`,
        ...rows.map((row) => `| ${columns.map((column) => mdCell(cellText(row[column], ", "))).join(" | ")} |`),
    ].join("\n") + "\n"
}

/** Saves the technologies as technologies.<format> on the device. */
export function downloadTechnologies(content: string, format: ExportFormat): void {
    const url = URL.createObjectURL(new Blob([content], { type: MIME_TYPES[format] }))
    const link = document.createElement("a")
    link.href = url
    link.download = `technologies.${format}`
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}
