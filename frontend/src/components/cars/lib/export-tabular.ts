import i18nConfig from "@/shared/i18n/i18n-config"
import { localeDirection } from "@/shared/lib/locale-direction"

/** A value of a raw export cell. `null` is an empty cell and a list is joined with `|`. */
export type ExportCell = string | number | null | readonly string[]

/**
 * Spreadsheets run a cell that starts with one of these as a formula. The names in the catalog never do,
 * but the check keeps the files safe if a text ever does.
 */
const FORMULA_START = /^[=+\-@\t\r]/

function cellText(value: ExportCell): string {
    if (value === null) return ""
    if (typeof value === "number") return String(value)
    if (typeof value !== "string") return value.join("|")
    return FORMULA_START.test(value) ? `'${value}` : value
}

function csvCell(text: string): string {
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** RFC 4180 text: CRLF line breaks, quotes doubled, a header row first. A leading byte order mark lets Excel read it as UTF-8. */
export function toCsvTable(header: readonly string[], rows: readonly (readonly ExportCell[])[]): string {
    const lines = [header.join(","), ...rows.map((row) => row.map((cell) => csvCell(cellText(cell))).join(","))]
    return `\uFEFF${lines.join("\r\n")}\r\n`
}

/** Tab-separated text, for pasting straight into a spreadsheet. Tabs and line breaks inside a text become spaces. */
export function toTsvTable(header: readonly string[], rows: readonly (readonly ExportCell[])[]): string {
    const clean = (text: string) => text.replace(/[\t\r\n]+/g, " ")
    const lines = [header.join("\t"), ...rows.map((row) => row.map((cell) => clean(cellText(cell))).join("\t"))]
    return `${lines.join("\n")}\n`
}

/** JSON Lines: one JSON object per line, for tools that read a file record by record. */
export function toJsonLines(records: readonly object[]): string {
    return records.length === 0 ? "" : `${records.map((record) => JSON.stringify(record)).join("\n")}\n`
}

const markdownCell = (text: string) => text.replaceAll("|", "\\|").replace(/\s*[\r\n]+\s*/g, " ")

/** A Markdown table from texts that are already in the language of the page. */
export function toMarkdownTable(header: readonly string[], rows: readonly (readonly string[])[]): string {
    const line = (cells: readonly string[]) => `| ${cells.map(markdownCell).join(" | ")} |`
    return `${[line(header), line(header.map(() => "---")), ...rows.map(line)].join("\n")}\n`
}

const HTML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char)

/** A standalone web page with one table, in the language and reading direction of the page. Every text is escaped. */
export function toHtmlTable(title: string, header: readonly string[], rows: readonly (readonly string[])[], locale: string): string {
    const language = i18nConfig.locales.find((item) => item === locale) ?? i18nConfig.defaultLocale
    const cells = (tag: "th" | "td", row: readonly string[]) => `<tr>${row.map((cell) => `<${tag}>${escapeHtml(cell)}</${tag}>`).join("")}</tr>`
    return `${[
        "<!DOCTYPE html>",
        `<html lang="${language}" dir="${localeDirection(language)}">`,
        "<head>",
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        `<title>${escapeHtml(title)}</title>`,
        "<style>body{font-family:system-ui,sans-serif;margin:1.5rem}table{border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:.4rem .7rem;text-align:start}th{background:#f1f5f9}</style>",
        "</head>",
        "<body>",
        `<h1>${escapeHtml(title)}</h1>`,
        "<table>",
        `<thead>${cells("th", header)}</thead>`,
        `<tbody>${rows.map((row) => cells("td", row)).join("")}</tbody>`,
        "</table>",
        "</body>",
        "</html>",
    ].join("\n")}\n`
}
