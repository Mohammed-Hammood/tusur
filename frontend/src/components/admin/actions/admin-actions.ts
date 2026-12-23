import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import type { VisitorsFiltersTypes } from "@/shared/types"
import type { AdminVisitorT } from "../queries/visitors-api"

/** Deletes a visitor (admin). */
export const deleteVisitor = (
    { visitor }: { visitor: AdminVisitorT; filters?: VisitorsFiltersTypes },
    token: string | null,
) => request<void>(Endpoints.adminVisitor(visitor.uuid), { method: "DELETE", token })

/** Thrown when a picked file is not a backup. `message` is a key of admin.json. */
export class BackupFileError extends Error {}

export type DatasetInfoT = { name: string; tables: string[]; rows: number }

/** The datasets of a backup with their rows now (superusers). */
export const fetchDatasets = (token: string | null, signal?: AbortSignal) =>
    request<DatasetInfoT[]>(Endpoints.adminDatasets, { token, signal })

/** A backup of the datasets as a JSON file (superusers). */
export const downloadBackup = async (datasets: string[], includePasswords: boolean, token: string | null) => {
    const data = await request<object>(Endpoints.adminDataExport(datasets, includePasswords), { token })
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, "0")
    const href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }))
    const anchor = document.createElement("a")
    anchor.href = href
    anchor.download = `backup-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(href)
}

/** Restores a backup file (superusers): rows with the same id are replaced. Answers the rows per table. */
export const restoreBackup = async (text: string, token: string | null) => {
    let data: unknown
    try {
        data = JSON.parse(text)
    } catch {
        throw new BackupFileError("backup_error_not_json")
    }
    const objects = Array.isArray(data) ? data : (data as { objects?: unknown })?.objects
    if (!Array.isArray(objects) || objects.length === 0) throw new BackupFileError("backup_error_no_rows")
    return request<Record<string, number>>(Endpoints.adminDataImport, { method: "POST", body: { objects }, token })
}
