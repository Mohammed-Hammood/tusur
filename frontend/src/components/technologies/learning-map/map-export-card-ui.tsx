"use client"
import type { IconType } from "react-icons"
import { useTranslation } from "react-i18next"
import { RiBracesLine, RiFileExcel2Line, RiFilePdf2Line, RiMarkdownLine } from "react-icons/ri"
import { Button } from "@/components/shared/shadcn-ui"
import { ControlPanelCard } from "@/components/shared/side-card"
import { localizedPath } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"
import { buildMapExport, downloadMap, MAP_EXPORT_FORMATS, mapPrintHtml, printMap, serializeMap, type MapExportFormat } from "../lib/export-map"
import type { FieldId } from "../lib/fields"
import { picksToSearch } from "../lib/learning-paths"
import type { LearningStage } from "../types"

const FORMAT_ICONS: Record<MapExportFormat, IconType> = {
    pdf: RiFilePdf2Line,
    md: RiMarkdownLine,
    json: RiBracesLine,
    csv: RiFileExcel2Line,
}

type Props = {
    field: FieldId
    stages: readonly LearningStage[]
    /** The technologies ticked on this device (empty before they are read). */
    learned: ReadonlySet<string>
    /** The choices made on the map. */
    picks: Readonly<Record<string, string>>
}

/** Control panel of a learning map: saves it, with this device's ticks and the chosen path, as a PDF, a Markdown checklist, JSON or CSV. */
export function MapExportCard({ field, stages, learned, picks }: Props) {
    const { t, i18n } = useTranslation("technologies")
    const translate = (key: string, values?: Record<string, unknown>) => t(key, values ?? {})

    const exportAs = (format: MapExportFormat) => {
        const origin = window.location.origin
        const data = buildMapExport({
            field,
            stages,
            learned,
            picks,
            t: translate,
            mapUrl: origin + localizedPath(i18n.language, AppRoutes.technologies_field_map(field)) + picksToSearch(stages, picks),
            itemUrl: (id) => origin + localizedPath(i18n.language, AppRoutes.technology(id)),
        })
        if (format === "pdf") printMap(mapPrintHtml(data, translate, i18n.language, i18n.dir()))
        else downloadMap(serializeMap(data, format, translate), format, `${field}-learning-map`)
    }

    return (
        <ControlPanelCard>
            <p className="text-sm text-muted-foreground">{t("map_export_hint")}</p>
            <div className="flex flex-wrap gap-2">
                {MAP_EXPORT_FORMATS.map((format) => {
                    const Icon = FORMAT_ICONS[format]
                    return (
                        <Button key={format} type="button" variant="outline" className="gap-2" onClick={() => exportAs(format)} title={t(`map_export_${format}_hint`)}>
                            <Icon className="size-4" aria-hidden />
                            {t(`export_${format}`)}
                        </Button>
                    )
                })}
            </div>
        </ControlPanelCard>
    )
}
