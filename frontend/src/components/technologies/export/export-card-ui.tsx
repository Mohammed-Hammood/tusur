"use client"
import { useTranslation } from "react-i18next"
import { RiFileExcel2Line, RiBracesLine, RiMarkdownLine } from "react-icons/ri"
import type { IconType } from "react-icons"
import { Button } from "@/components/shared/shadcn-ui"
import { ControlPanelCard } from "@/components/shared/side-card"
import { downloadTechnologies, EXPORT_FORMATS, serializeTechnologies, toExportRow, type ExportFormat } from "../lib/export-technologies"
import type { Technology } from "../types"

const FORMAT_ICONS: Record<ExportFormat, IconType> = {
    json: RiBracesLine,
    csv: RiFileExcel2Line,
    md: RiMarkdownLine,
}

type Props = {
    /** The technologies that match the filters, in their current order. */
    technologies: readonly Technology[]
}

/** Control panel of the catalogue: downloads the filtered technologies as JSON, CSV or Markdown. */
export function ExportCard({ technologies }: Props) {
    const { t } = useTranslation("technologies")

    const exportAs = (format: ExportFormat) => {
        const rows = technologies.map((technology) => toExportRow(technology, t))
        const headers = { name: t("export_column_name"), categories: t("category_label"), year: t("export_column_year"), what: t("export_column_what"), website: t("export_column_website") }
        downloadTechnologies(serializeTechnologies(rows, format, headers), format)
    }

    return (
        <ControlPanelCard>
            <p className="text-sm text-muted-foreground">{t("export_hint", { count: technologies.length })}</p>
            <div className="flex flex-wrap gap-2">
                {EXPORT_FORMATS.map((format) => {
                    const Icon = FORMAT_ICONS[format]
                    return (
                        <Button key={format} type="button" variant="outline" className="gap-2" disabled={technologies.length === 0} onClick={() => exportAs(format)} title={t(`export_${format}_hint`)}>
                            <Icon className="size-4" aria-hidden />
                            {t(`export_${format}`)}
                        </Button>
                    )
                })}
            </div>
        </ControlPanelCard>
    )
}
