"use client"
import { Suspense, useState, type FormEvent } from "react"
import dynamic from "next/dynamic"
import { useTranslation } from "react-i18next"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { RiArrowGoBackLine, RiHistoryLine } from "react-icons/ri"
import { languageLabelKey, type ContentLanguageT } from "@/components/shared/language-select"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { useModalBusy } from "@/components/shared/modal-shell"
import { Button, Input, Label, Textarea } from "@/components/shared/shadcn-ui"
import { FRESH_BOOKS_KEY } from "../constants"
import { fetchHadithHistory, refreshHadithPage, restoreHadithFields, saveHadithEdit, type HadithEditRecordT, type HadithEditT } from "../api/hadith-api"
import type { HadithPageT, HadithT } from "../types"

const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), { loading: () => null })

/** The long texts of the form, in their order, with their language and direction. */
const TEXTS = [
    { field: "arabic", language: "ar", dir: "rtl", rows: 8, className: "font-hadith text-lg leading-loose" },
    { field: "english", language: "en", dir: "ltr", rows: 6, className: "" },
    { field: "persian", language: "fa", dir: "rtl", rows: 6, className: "" },
    { field: "spanish", language: "es", dir: "ltr", rows: 6, className: "" },
    { field: "russian", language: "ru", dir: "ltr", rows: 6, className: "" },
] as const
const FIELDS: (keyof HadithEditT)[] = ["arabic", "english", "narrator", "persian", "spanish", "russian"]
const LANGUAGE_OF: Partial<Record<keyof HadithEditT, ContentLanguageT>> = { arabic: "ar", english: "en", persian: "fa", spanish: "es", russian: "ru" }
const RTL_FIELDS = new Set(["arabic", "persian"])

const historyKey = (id: string) => ["hadith-history", id]

type Props = {
    open: boolean
    onClose: () => void
    hadith: HadithT
    /** The hadith as saved, so the card shows it at once. */
    onSaved: (hadith: HadithT) => void
}

/** Corrects a hadith (admins): the Arabic, the English, the narrator and the translations, with their history. */
export function EditHadithModal({ open, onClose, ...props }: Props): JSX.Element | null {
    const { t } = useTranslation("hadith")
    if (!open) return null
    return (
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("edit_hadith_title", { number: props.hadith.reference || props.hadith.number })} size="2xl" expandable>
                {({ close }) => <EditHadithForm {...props} onClose={close} />}
            </ModalShell>
        </Suspense>
    )
}

/**
 * After a save: the lists already read and the admin's copy of the page get the saved hadith, the history is read
 * again, and the server copy of the hadith's page is dropped so visitors see the change at once.
 */
function usePublishHadith(onSaved: (hadith: HadithT) => void) {
    const queryClient = useQueryClient()
    const { token } = useAuth()
    return (saved: HadithT) => {
        const update = (page: HadithPageT | undefined) =>
            page && { ...page, items: page.items.map((item) => (item.id === saved.id ? saved : item)) }
        queryClient.setQueriesData<HadithPageT>({ queryKey: ["hadith-page"] }, update)
        queryClient.setQueriesData<HadithPageT>({ predicate: ({ queryKey }) => typeof queryKey[0] === "string" && queryKey[0].includes("/hadith/ids") }, update)
        queryClient.setQueryData(["hadith-fresh", saved.id], saved)
        void queryClient.invalidateQueries({ queryKey: historyKey(saved.id) })
        // the admins' progress card counts the translations
        void queryClient.invalidateQueries({ queryKey: FRESH_BOOKS_KEY })
        void refreshHadithPage(saved, token)
        onSaved(saved)
    }
}

const textsOf = (hadith: HadithT): HadithEditT => Object.fromEntries(FIELDS.map((field) => [field, hadith[field]])) as HadithEditT

function EditHadithForm({ hadith: given, onSaved, onClose }: Omit<Props, "open">) {
    const { t } = useTranslation("hadith")
    const { token } = useAuth()
    const handleError = useApiErrorHandler()
    const publish = usePublishHadith(onSaved)
    // the hadith as last saved (a restore keeps the modal open)
    const [hadith, setHadith] = useState(given)
    const [values, setValues] = useState<HadithEditT>(() => textsOf(given))
    const set = (field: keyof HadithEditT, value: string) => setValues((current) => ({ ...current, [field]: value }))

    // only what changed is sent: the source fields sent are marked as corrected
    const changes = Object.fromEntries(
        FIELDS.map((field) => [field, values[field].trim()] as const).filter(([field, value]) => value !== hadith[field].trim()),
    ) as Partial<HadithEditT>
    const changed = Object.keys(changes).length > 0
    const valid = values.arabic.trim() !== ""

    const save = useMutation({
        mutationFn: () => saveHadithEdit(hadith, changes, token),
        onSuccess: (saved) => {
            publish(saved)
            onClose()
        },
        onError: handleError,
    })
    const restore = useMutation({
        mutationFn: (field: keyof HadithEditT) => restoreHadithFields(hadith, [field], token),
        onSuccess: (saved, field) => {
            setHadith(saved)
            set(field, saved[field])
            publish(saved)
        },
        onError: handleError,
    })
    const busy = save.isPending || restore.isPending
    useModalBusy(busy)

    const submit = (event: FormEvent) => {
        event.preventDefault()
        if (changed && valid && !busy) save.mutate()
    }
    const label = (field: keyof HadithEditT) => {
        const language = LANGUAGE_OF[field]
        return language ? t(languageLabelKey(language), { ns: "common" }) : t("field_narrator")
    }

    /** The label of a field, with "corrected" and the button that gives back the source text. */
    const fieldLabel = (field: keyof HadithEditT) => (
        <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor={`hadith-edit-${field}`} className="flex items-center gap-2">
                {label(field)}
                {hadith.edited.includes(field) && <span className="text-xs font-normal text-muted-foreground">· {t("edit_hadith_corrected")}</span>}
            </Label>
            {hadith.edited.includes(field) && (
                <Button type="button" variant="ghost" size="sm" className="h-7 gap-1.5 text-xs" disabled={busy} onClick={() => restore.mutate(field)}>
                    <RiArrowGoBackLine aria-hidden /> {t("edit_hadith_restore")}
                </Button>
            )}
        </div>
    )

    return (
        <form onSubmit={submit} className="flex flex-col gap-4 p-2">
            <p className="text-sm text-muted-foreground">{t("edit_hadith_note")}</p>

            {TEXTS.map(({ field, language, dir, rows, className }) => (
                <div key={field} className="flex flex-col gap-1.5">
                    {fieldLabel(field)}
                    <Textarea
                        id={`hadith-edit-${field}`}
                        dir={dir}
                        lang={language}
                        rows={rows}
                        value={values[field]}
                        required={field === "arabic"}
                        onChange={(event) => set(field, event.target.value)}
                        placeholder={field === "arabic" ? undefined : t("edit_hadith_empty")}
                        className={className}
                    />
                    {field === "english" && (
                        <div className="mt-2 flex flex-col gap-1.5">
                            {fieldLabel("narrator")}
                            <Input id="hadith-edit-narrator" maxLength={300} value={values.narrator} onChange={(event) => set("narrator", event.target.value)} />
                        </div>
                    )}
                </div>
            ))}

            <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={!changed || !valid || busy}>{save.isPending ? t("saving") : t("save")}</Button>
                <Button type="button" variant="outline" onClick={onClose} disabled={busy}>{t("cancel")}</Button>
            </div>

            <HadithHistory hadith={hadith} label={label} onUse={set} />
        </form>
    )
}

type HistoryProps = {
    hadith: HadithT
    label: (field: keyof HadithEditT) => string
    /** Puts an older text in the form (saved only with "Save"). */
    onUse: (field: keyof HadithEditT, text: string) => void
}

/** The changes admins made to the hadith, newest first, read when it is opened. */
function HadithHistory({ hadith, label, onUse }: HistoryProps) {
    const { t, i18n } = useTranslation("hadith")
    const { token } = useAuth()
    const [open, setOpen] = useState(false)
    const history = useQuery({
        queryKey: historyKey(hadith.id),
        queryFn: ({ signal }) => fetchHadithHistory(hadith, token, signal),
        enabled: open,
    })
    const date = (value: string) => new Date(value).toLocaleString(i18n.language, { dateStyle: "medium", timeStyle: "short" })

    return (
        <details className="rounded-md border border-border" onToggle={(event) => setOpen(event.currentTarget.open)}>
            <summary className="flex cursor-pointer items-center gap-2 p-3 text-sm font-medium">
                <RiHistoryLine aria-hidden /> {t("edit_history")}
            </summary>
            <div className="flex flex-col gap-3 border-t border-border p-3 text-sm">
                {history.isLoading && <p className="text-muted-foreground">{t("loading")}</p>}
                {history.isError && <p role="alert" className="text-muted-foreground">{t("error_load")}</p>}
                {history.data?.length === 0 && <p className="text-muted-foreground">{t("edit_history_empty")}</p>}
                {history.data?.map((record: HadithEditRecordT) => (
                    <section key={record.id} className="flex flex-col gap-2 rounded-md bg-muted/60 p-2.5">
                        <p className="text-xs text-muted-foreground">
                            {date(record.createdAt)} · {record.user || t("edit_history_deleted_user")} · {t(`edit_action_${record.action}`)}
                        </p>
                        {Object.entries(record.changes).map(([field, change]) => {
                            const key = field as keyof HadithEditT
                            const dir = RTL_FIELDS.has(field) ? "rtl" : "ltr"
                            return (
                                <div key={field} className="flex flex-col gap-1">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-medium">{FIELDS.includes(key) ? label(key) : field}</span>
                                        {FIELDS.includes(key) && (
                                            <Button type="button" variant="ghost" size="sm" className="h-7 text-xs" onClick={() => onUse(key, change.old)}>
                                                {t("edit_history_use_old")}
                                            </Button>
                                        )}
                                    </div>
                                    <p dir={dir} className="line-clamp-3 whitespace-pre-line text-muted-foreground line-through decoration-1">{change.old || "—"}</p>
                                    <p dir={dir} className="line-clamp-3 whitespace-pre-line">{change.new || "—"}</p>
                                </div>
                            )
                        })}
                    </section>
                ))}
            </div>
        </details>
    )
}
