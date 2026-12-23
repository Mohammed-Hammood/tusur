"use client"

import { RiCheckLine, RiFileCopyLine, RiDownloadLine } from "react-icons/ri"
import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import type { TFunction } from "i18next"
import { ControlPanelCard } from "@/components/shared/side-card"
import { Button } from "@/components/shared/shadcn-ui"
import { formatNumber } from "../lib/format-number"
import { CAR_EXPORT_FORMATS } from "../constants"
import { OptionSelect } from "@/components/shared/option-select"
import { downloadTextFile } from "../lib/download-file"
import { EXPORT_FILE_TYPES, exportFileName, isExportFormat } from "../lib/export-cars"
import type { CarExportFormat } from "../types"

/** How long the "Copied" confirmation stays on the button. */
const COPIED_MS = 2000

type ExportCardProps = {
    /** How many items the filters show; nothing can be exported when it is 0. */
    count: number
    /** The file name without its extension. */
    baseName: string
    /** The text of the chosen format. */
    serialize: (format: CarExportFormat, t: TFunction<"cars">, locale: string) => string
    /** Texts of the line under the format: what is exported, and what to do when nothing is. */
    hintKey: "export_hint" | "export_companies_hint"
    emptyKey: "export_empty" | "export_companies_empty"
}

/** Saves or copies the items that the filters show (cars or companies), in the chosen format. */
export function ExportCard({ count, baseName, serialize, hintKey, emptyKey }: ExportCardProps) {
    const { t, i18n } = useTranslation("cars")
    const [format, setFormat] = useState<CarExportFormat>("json")
    const [copied, setCopied] = useState(false)
    const [copyFailed, setCopyFailed] = useState(false)
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
    const empty = count === 0

    useEffect(() => () => clearTimeout(timer.current), [])

    const text = () => serialize(format, t, i18n.language)

    const download = () => downloadTextFile(exportFileName(format, baseName), text(), EXPORT_FILE_TYPES[format].mime)

    const copy = async () => {
        let ok = false
        try {
            await navigator.clipboard.writeText(text())
            ok = true
        } catch {
            // No clipboard permission, or an insecure page: the button says so instead of failing silently.
        }
        setCopied(ok)
        setCopyFailed(!ok)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => {
            setCopied(false)
            setCopyFailed(false)
        }, COPIED_MS)
    }

    return (
        <ControlPanelCard>
            <OptionSelect
                id="cars-export-format"
                label={t("export_format_label")}
                value={format}
                onChange={(value) => {
                    if (isExportFormat(value)) setFormat(value)
                }}
                options={CAR_EXPORT_FORMATS.map((id) => ({ value: id, label: t(`export_format_${id}`) }))}
            />

            <p className="text-sm text-muted-foreground">{empty ? t(emptyKey) : t(hintKey, { total: formatNumber(count, i18n.language) })}</p>

            <div className="flex flex-wrap gap-2">
                <Button type="button" className="gap-2" onClick={download} disabled={empty}>
                    <RiDownloadLine className="size-4" aria-hidden />
                    {t("export_download")}
                </Button>
                <Button type="button" variant="outline" className="gap-2" onClick={copy} disabled={empty}>
                    {copied ? <RiCheckLine className="size-4" aria-hidden /> : <RiFileCopyLine className="size-4" aria-hidden />}
                    {copyFailed ? t("export_copy_failed") : copied ? t("export_copied") : t("export_copy")}
                </Button>
            </div>
            <span role="status" className="sr-only">
                {copyFailed ? t("export_copy_failed") : copied ? t("export_copied") : ""}
            </span>
        </ControlPanelCard>
    )
}
