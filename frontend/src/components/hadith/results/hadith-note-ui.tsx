"use client"
import { useId, useState } from "react"
import { useTranslation } from "react-i18next"
import { RiStickyNoteLine } from "react-icons/ri"
import { Button, Textarea } from "@/components/shared/shadcn-ui"
import { HADITH_NOTE_MAX_LENGTH } from "../constants"
import { useSavedHadith } from "../hooks"

/** The user's own note on a saved hadith: shown under it, with Add / Edit. */
export function HadithNote({ id }: { id: string }) {
    const { t } = useTranslation("hadith")
    const savedHadith = useSavedHadith()
    const note = savedHadith.noteOf(id)
    const [draft, setDraft] = useState<string | null>(null)
    const [saving, setSaving] = useState(false)
    const fieldId = useId()

    const save = async () => {
        if (draft === null) return
        setSaving(true)
        const done = await savedHadith.setNote(id, draft)
        setSaving(false)
        if (done) setDraft(null)
    }

    if (draft !== null) {
        return (
            <form
                className="flex flex-col gap-2"
                onSubmit={(event) => {
                    event.preventDefault()
                    void save()
                }}
            >
                <label htmlFor={fieldId} className="text-sm text-muted-foreground">{t("note_label")}</label>
                <Textarea
                    id={fieldId}
                    dir="auto"
                    rows={3}
                    autoFocus
                    value={draft}
                    maxLength={HADITH_NOTE_MAX_LENGTH}
                    placeholder={t("note_placeholder")}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === "Escape") setDraft(null)
                    }}
                />
                <div className="flex items-center gap-2">
                    <Button type="submit" size="sm" disabled={saving}>{t("note_save")}</Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setDraft(null)}>{t("note_cancel")}</Button>
                    <span className="ms-auto text-xs text-muted-foreground">{draft.length} / {HADITH_NOTE_MAX_LENGTH}</span>
                </div>
            </form>
        )
    }

    return note ? (
        <div className="flex flex-col gap-1 rounded-md border border-dashed border-border p-3">
            <span className="flex items-center gap-1 text-xs text-muted-foreground"><RiStickyNoteLine className="size-3.5" aria-hidden />{t("note_label")}</span>
            <p dir="auto" className="whitespace-pre-line text-start text-sm">{note}</p>
            <Button type="button" variant="ghost" size="sm" className="-ms-2 self-start" onClick={() => setDraft(note)}>{t("note_edit")}</Button>
        </div>
    ) : (
        <Button type="button" variant="ghost" size="sm" className="-ms-2 self-start" disabled={!savedHadith.canNote(id)} onClick={() => setDraft("")}>
            <RiStickyNoteLine className="size-4" aria-hidden />
            {t("note_add")}
        </Button>
    )
}
