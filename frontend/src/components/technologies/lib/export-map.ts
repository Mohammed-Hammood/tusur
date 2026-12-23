import { effectivePicks, stageView } from "./learning-paths"
import { isStageDone, mapProgress } from "./learning-maps"
import { technologyById } from "./technologies-data"
import type { LearningStage } from "../types"

export type MapExportFormat = "pdf" | "json" | "md" | "csv"

/** PDF to print or keep, JSON for programs, a Markdown checklist for notes and GitHub, CSV for spreadsheets. */
export const MAP_EXPORT_FORMATS: readonly MapExportFormat[] = ["pdf", "md", "json", "csv"]

const MIME_TYPES: Record<Exclude<MapExportFormat, "pdf">, string> = {
    json: "application/json;charset=utf-8",
    md: "text/markdown;charset=utf-8",
    csv: "text/csv;charset=utf-8",
}

/** Translates a key of the technologies namespace, with values. */
type Translate = (key: string, values?: Record<string, unknown>) => string

export type MapItemExport = { id: string; name: string; what: string; url: string; learned: boolean }

export type MapStepExport = {
    number: number
    id: string
    kind: LearningStage["kind"]
    kind_label: string
    title: string
    text: string
    done: boolean
    /** The chosen technology of a "pick one" step, or null. */
    picked: string | null
    items: MapItemExport[]
    also_good_to_know: MapItemExport[]
}

export type MapExport = {
    field: string
    title: string
    url: string
    exported_at: string
    progress: { done: number; total: number }
    /** The choices made on the map, in the order of the steps. */
    path: { step: string; id: string; name: string }[]
    steps: MapStepExport[]
}

type BuildOptions = {
    field: string
    stages: readonly LearningStage[]
    learned: ReadonlySet<string>
    t: Translate
    /** The absolute address of the map page. */
    mapUrl: string
    /** The absolute address of a technology's page. */
    itemUrl: (id: string) => string
    /** The choices made on the map: a step shows what fits them, a chosen step only its choice. */
    picks?: Readonly<Record<string, string>>
    now?: Date
}

/** The map as plain data, in the current language, with this device's ticks and the path chosen on it. */
export function buildMapExport({ field, stages, learned, t, mapUrl, itemUrl, picks = {}, now = new Date() }: BuildOptions): MapExport {
    const chosen = effectivePicks(stages, picks)
    const toItem = (id: string): MapItemExport => ({
        id,
        name: technologyById(id)?.name ?? id,
        what: t(`tech_${id}_what`),
        url: itemUrl(id),
        learned: learned.has(id),
    })
    return {
        field,
        title: t("learning_map_title", { field: t(`field_${field}`) }),
        url: mapUrl,
        exported_at: now.toISOString(),
        progress: mapProgress(stages, learned, chosen),
        path: stages.filter((stage) => chosen[stage.id]).map((stage) => ({ step: stage.id, id: chosen[stage.id], name: technologyById(chosen[stage.id])?.name ?? chosen[stage.id] })),
        steps: stages.map((stage, index) => {
            const view = stageView(stage, stages, chosen)
            const picked = chosen[stage.id] ?? null
            return {
                number: index + 1,
                id: stage.id,
                kind: stage.kind,
                kind_label: t(`map_kind_${stage.kind}`),
                title: t(`map_${field}_${stage.id}_title`),
                text: t(`map_${field}_${stage.id}_text`),
                done: isStageDone(stage, learned, view.items),
                picked,
                items: (picked ? [picked] : view.items).map(toItem),
                also_good_to_know: view.alternatives.map(toItem),
            }
        }),
    }
}

const mdText = (text: string): string => text.replace(/([\\`*_[\]<>|])/g, "\\$1").replace(/\r?\n/g, " ")

/** A Markdown checklist: one heading per step, ticked boxes for what is learned. */
function toMarkdown(data: MapExport, t: Translate): string {
    const lines = [`# ${mdText(data.title)}`, "", `${t("map_progress", data.progress)} · ${data.url}`, ""]
    if (data.path.length > 0) lines.push(`**${mdText(t("map_your_path"))}:** ${data.path.map((entry) => mdText(entry.name)).join(" → ")}`, "")
    for (const step of data.steps) {
        lines.push(`## ${t("map_step", { number: step.number })}. ${mdText(step.title)}${step.done ? " ✓" : ""}`, "", `*${mdText(step.kind_label)}*: ${mdText(step.text)}`, "")
        for (const item of step.items) lines.push(`- [${item.learned ? "x" : " "}] [${mdText(item.name)}](${item.url}): ${mdText(item.what)}`)
        if (step.also_good_to_know.length > 0) {
            lines.push("", `${mdText(t("map_also_good"))}:`, "")
            for (const item of step.also_good_to_know) lines.push(`- [${item.learned ? "x" : " "}] [${mdText(item.name)}](${item.url})`)
        }
        lines.push("")
    }
    return lines.join("\n")
}

/** A CSV cell: quoted when needed, and a leading = + - @ is escaped so spreadsheets never run it as a formula. */
const csvCell = (value: string | number | boolean): string => {
    const text = String(value)
    const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

/** One row per technology of the map, with its step and whether it is learned. */
function toCsv(data: MapExport): string {
    const header = ["step", "step_title", "kind", "role", "id", "name", "learned", "what", "url"]
    const rows = data.steps.flatMap((step) => [
        ...step.items.map((item) => [step.number, step.title, step.kind, "item", item.id, item.name, item.learned, item.what, item.url]),
        ...step.also_good_to_know.map((item) => [step.number, step.title, step.kind, "also_good_to_know", item.id, item.name, item.learned, item.what, item.url]),
    ])
    // the byte order mark makes Excel read the file as UTF-8 (Arabic, Persian and Russian texts)
    return `﻿${[header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`
}

/** The file contents of the map in a text format. */
export function serializeMap(data: MapExport, format: Exclude<MapExportFormat, "pdf">, t: Translate): string {
    if (format === "json") return JSON.stringify(data, null, 2)
    if (format === "md") return toMarkdown(data, t)
    return toCsv(data)
}

const escapeHtml = (text: string): string =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")

/** A printable page of the map: the browser's print dialog saves it as a PDF, in any language and direction. */
export function mapPrintHtml(data: MapExport, t: Translate, language: string, dir: "ltr" | "rtl"): string {
    const item = (entry: MapItemExport) =>
        `<li class="${entry.learned ? "learned" : ""}"><span class="box">${entry.learned ? "✓" : ""}</span><div><a href="${escapeHtml(entry.url)}">${escapeHtml(entry.name)}</a><p>${escapeHtml(entry.what)}</p></div></li>`
    const steps = data.steps
        .map(
            (step) => `<section class="step">
  <h2><span class="number">${escapeHtml(t("map_step", { number: step.number }))}</span> ${escapeHtml(step.title)} <span class="kind">${escapeHtml(step.kind_label)}</span>${step.done ? ` <span class="done">✓ ${escapeHtml(t("map_stage_done"))}</span>` : ""}</h2>
  <p class="text">${escapeHtml(step.text)}</p>
  <ul>${step.items.map(item).join("")}</ul>
  ${step.also_good_to_know.length > 0 ? `<p class="also">${escapeHtml(t("map_also_good"))}: ${step.also_good_to_know.map((entry) => `${entry.learned ? "✓ " : ""}${escapeHtml(entry.name)}`).join(" · ")}</p>` : ""}
</section>`,
        )
        .join("\n")
    return `<!DOCTYPE html>
<html lang="${escapeHtml(language)}" dir="${dir}">
<head>
<meta charset="utf-8">
<title>${escapeHtml(data.title)}</title>
<style>
  @page { margin: 14mm; }
  * { box-sizing: border-box; }
  body { font-family: system-ui, "Segoe UI", Tahoma, "Noto Sans", "Noto Sans Arabic", sans-serif; color: #111; font-size: 11pt; line-height: 1.45; margin: 0; }
  header { border-bottom: 2px solid #111; padding-bottom: 6pt; margin-bottom: 10pt; }
  h1 { font-size: 20pt; margin: 0 0 4pt; }
  .meta { color: #555; font-size: 9pt; margin: 0; }
  .path { margin: 4pt 0 0; font-size: 11pt; }
  .step { break-inside: avoid; border: 1px solid #ccc; border-radius: 6pt; padding: 8pt 10pt; margin-bottom: 8pt; }
  h2 { font-size: 13pt; margin: 0 0 3pt; }
  .number { color: #555; font-weight: 600; }
  .kind, .done { font-size: 8.5pt; font-weight: 500; border: 1px solid #999; border-radius: 99pt; padding: 0 6pt; vertical-align: middle; }
  .done { border-color: #198754; color: #198754; }
  .text { margin: 0 0 6pt; color: #333; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 3pt 12pt; }
  li { display: flex; gap: 6pt; align-items: flex-start; }
  li p { margin: 0; color: #555; font-size: 8.5pt; }
  .box { flex: none; width: 10pt; height: 10pt; border: 1px solid #555; border-radius: 2pt; font-size: 8pt; line-height: 9pt; text-align: center; margin-top: 2pt; }
  .learned .box { background: #198754; border-color: #198754; color: #fff; }
  a { color: #111; font-weight: 600; text-decoration: none; }
  .also { margin: 6pt 0 0; font-size: 9pt; color: #555; }
</style>
</head>
<body>
<header>
  <h1>${escapeHtml(data.title)}</h1>
  <p class="meta">${escapeHtml(t("map_progress", data.progress))} · ${escapeHtml(data.url)} · ${escapeHtml(new Date(data.exported_at).toLocaleDateString(language))}</p>
  ${data.path.length > 0 ? `<p class="path"><strong>${escapeHtml(t("map_your_path"))}:</strong> ${data.path.map((entry) => escapeHtml(entry.name)).join(dir === "rtl" ? " ← " : " → ")}</p>` : ""}
</header>
${steps}
</body>
</html>`
}

/** Saves a text export as <name>.<format> on the device. */
export function downloadMap(content: string, format: Exclude<MapExportFormat, "pdf">, name: string): void {
    const url = URL.createObjectURL(new Blob([content], { type: MIME_TYPES[format] }))
    const link = document.createElement("a")
    link.href = url
    link.download = `${name}.${format}`
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Opens the print dialog for the printable page, in a hidden frame (no pop-up to block); "Save as PDF" makes the file. */
export function printMap(html: string): void {
    const frame = document.createElement("iframe")
    frame.setAttribute("aria-hidden", "true")
    frame.style.cssText = "position:fixed;inset-inline-end:0;bottom:0;width:0;height:0;border:0;visibility:hidden"
    document.body.appendChild(frame)
    const view = frame.contentWindow
    if (!view) {
        frame.remove()
        return
    }
    view.document.open()
    view.document.write(html)
    view.document.close()
    const cleanUp = () => setTimeout(() => frame.remove(), 1000)
    view.addEventListener("afterprint", cleanUp, { once: true })
    // give the layout one frame before printing
    setTimeout(() => {
        view.focus()
        view.print()
        // browsers that never fire afterprint
        setTimeout(() => frame.isConnected && frame.remove(), 60_000)
    }, 50)
}
