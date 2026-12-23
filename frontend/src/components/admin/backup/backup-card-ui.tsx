"use client"
import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "react-toastify"
import { RiDatabase2Line, RiDownloadLine, RiUploadLine } from "react-icons/ri"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { Button, Label, Switch } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { downloadBackup, fetchDatasets, restoreBackup, BackupFileError } from "../actions"

/** How long "Restore" waits for the second click. */
const CONFIRM_MS = 4000

/**
 * Superusers' side card: a backup of the site's data (users, trackers, quotes, stopwatch...) as one JSON file, by
 * dataset, and its restore (rows keep their ids: a row with the same id is replaced; all or nothing).
 * Texts live in admin.json.
 */
export function BackupCard() {
    const { t, i18n } = useTranslation("admin")
    const { token } = useAuth()
    const handleError = useApiErrorHandler()
    const queryClient = useQueryClient()
    const fileInput = useRef<HTMLInputElement>(null)
    const [unselected, setUnselected] = useState<string[]>([])
    const [includePasswords, setIncludePasswords] = useState(false)
    const [confirmRestore, setConfirmRestore] = useState(false)
    const [busy, setBusy] = useState(false)
    const toastOptions = { position: "top-center" as const, rtl: i18n.dir() === "rtl" }

    const { data: datasets = [] } = useQuery({
        queryKey: ["admin", "datasets", token ?? ""],
        queryFn: ({ signal }) => fetchDatasets(token, signal),
        enabled: !!token,
    })
    const selected = datasets.map((d) => d.name).filter((name) => !unselected.includes(name))
    const toggle = (name: string, on: boolean) =>
        setUnselected((list) => (on ? list.filter((n) => n !== name) : [...list, name]))

    const backup = () => {
        setBusy(true)
        downloadBackup(selected, includePasswords, token).catch(handleError).finally(() => setBusy(false))
    }

    const askRestore = () => {
        if (!confirmRestore) {
            setConfirmRestore(true)
            setTimeout(() => setConfirmRestore(false), CONFIRM_MS)
            return
        }
        setConfirmRestore(false)
        fileInput.current?.click()
    }

    const readFile = (file: File | undefined) => {
        if (!file) return
        setBusy(true)
        file.text()
            .then((text) => restoreBackup(text, token))
            .then((counts) => {
                const rows = Object.values(counts).reduce((sum, n) => sum + n, 0)
                toast.success(t("backup_restored", { rows, tables: Object.keys(counts).length }), { ...toastOptions, autoClose: 8000 })
                // everything on screen may have changed
                void queryClient.invalidateQueries()
            })
            .catch((error) => {
                if (error instanceof BackupFileError) toast.error(t(error.message), toastOptions)
                else handleError(error)
            })
            .finally(() => setBusy(false))
        if (fileInput.current) fileInput.current.value = ""
    }

    return (
        <CollapsibleSideCard
            title={<span className="flex items-center gap-2"><RiDatabase2Line aria-hidden /> {t("backup_title")}</span>}
            label={t("backup_title")}
        >
            <p className="text-xs text-muted-foreground">{t("backup_description")}</p>

            <fieldset className="flex flex-col gap-1.5" disabled={busy}>
                <legend className="mb-1 text-xs font-medium text-muted-foreground">{t("backup_datasets")}</legend>
                {datasets.map((dataset) => (
                    <div key={dataset.name} className="flex items-center justify-between gap-2">
                        <Label htmlFor={`backup-${dataset.name}`} className="text-sm font-normal">
                            {t(`dataset_${dataset.name}`)} <span className="text-xs text-muted-foreground">({dataset.rows})</span>
                        </Label>
                        <Switch
                            id={`backup-${dataset.name}`}
                            checked={selected.includes(dataset.name)}
                            onCheckedChange={(on) => toggle(dataset.name, on)}
                        />
                    </div>
                ))}
            </fieldset>

            <div className="flex items-center justify-between gap-2 border-t pt-2">
                <Label htmlFor="backup-passwords" className="text-sm font-normal">{t("backup_include_passwords")}</Label>
                <Switch id="backup-passwords" checked={includePasswords} onCheckedChange={setIncludePasswords} disabled={busy} />
            </div>
            {includePasswords && <p className="text-xs text-destructive">{t("backup_include_passwords_warning")}</p>}

            <div className="grid grid-cols-2 gap-2">
                <Button type="button" variant="outline" className="gap-2" onClick={backup} disabled={busy || selected.length === 0}>
                    <RiDownloadLine aria-hidden /> {t("backup_download")}
                </Button>
                <Button type="button" variant={confirmRestore ? "destructive" : "outline"} className="gap-2" onClick={askRestore} disabled={busy}>
                    <RiUploadLine aria-hidden /> {t(confirmRestore ? "backup_restore_confirm" : "backup_restore")}
                </Button>
                <input
                    ref={fileInput}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    aria-hidden
                    tabIndex={-1}
                    onChange={(e) => readFile(e.target.files?.[0])}
                />
            </div>
            {confirmRestore && <p className="text-xs text-destructive">{t("backup_restore_warning")}</p>}
        </CollapsibleSideCard>
    )
}
