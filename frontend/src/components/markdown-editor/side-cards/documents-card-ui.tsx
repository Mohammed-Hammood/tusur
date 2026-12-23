"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Check, FilePlus2, Pencil, Trash2, X } from "lucide-react"
import { Button, Input } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { MARKDOWN_EDITOR_TITLE_MAX } from "../constants"
import { cn } from "@/shared/lib"
import type { MarkdownDocumentT } from "../types"
import { MarkdownConfirmModal } from "../modals"
import { useMarkdownEditorStore } from "../store"

/** The documents saved on this device: open, add, rename and delete them. */
export function MarkdownDocumentsCard() {
    const { t, i18n } = useTranslation("markdown-editor")
    const documents = useMarkdownEditorStore((state) => state.documents)
    const activeId = useMarkdownEditorStore((state) => state.activeId)
    const { newDocument, selectDocument, renameDocument, deleteDocument } = useMarkdownEditorStore.getState()
    const [editingId, setEditingId] = useState<string | null>(null)
    const [draftTitle, setDraftTitle] = useState("")
    const [deleting, setDeleting] = useState<MarkdownDocumentT | null>(null)
    const [full, setFull] = useState(false)

    const titleOf = (doc: MarkdownDocumentT) => doc.title || t("untitled")
    const dateOf = (doc: MarkdownDocumentT) => {
        const date = doc.updated ? new Date(doc.updated) : null
        return date && !Number.isNaN(date.getTime())
            ? new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium", timeStyle: "short" }).format(date)
            : ""
    }

    const startRename = (doc: MarkdownDocumentT) => {
        setEditingId(doc.id)
        setDraftTitle(doc.title)
    }
    const saveRename = () => {
        if (editingId) renameDocument(editingId, draftTitle)
        setEditingId(null)
    }

    return (
        <CollapsibleSideCard title={t("documents")} label={t("documents")}>
            <Button type="button" variant="outline" className="gap-2 self-start" onClick={() => setFull(!newDocument())}>
                <FilePlus2 className="size-4" aria-hidden />{t("new_document")}
            </Button>
            {full && <p role="alert" className="text-sm text-destructive">{t("documents_full")}</p>}

            <ul className="flex max-h-72 flex-col gap-1 overflow-y-auto">
                {documents.map((doc) => (
                    <li
                        key={doc.id}
                        className={cn("flex items-center gap-1 rounded-md border px-2 py-1", doc.id === activeId ? "border-primary bg-accent" : "border-transparent")}
                    >
                        {editingId === doc.id ? (
                            <form className="flex min-w-0 flex-1 items-center gap-1" onSubmit={(event) => { event.preventDefault(); saveRename() }}>
                                <Input
                                    autoFocus
                                    value={draftTitle}
                                    maxLength={MARKDOWN_EDITOR_TITLE_MAX}
                                    placeholder={t("untitled")}
                                    aria-label={t("rename")}
                                    onChange={(event) => setDraftTitle(event.target.value)}
                                    onKeyDown={(event) => event.key === "Escape" && setEditingId(null)}
                                    className="h-8"
                                />
                                <Button type="submit" size="icon" variant="ghost" className="size-8 shrink-0" aria-label={t("save")} title={t("save")}>
                                    <Check className="size-4" aria-hidden />
                                </Button>
                                <Button type="button" size="icon" variant="ghost" className="size-8 shrink-0" aria-label={t("cancel")} title={t("cancel")} onClick={() => setEditingId(null)}>
                                    <X className="size-4" aria-hidden />
                                </Button>
                            </form>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={() => selectDocument(doc.id)}
                                    aria-current={doc.id === activeId ? "true" : undefined}
                                    // bg/width explicit: the global `button` rule paints every button grey and fit-content
                                    className="flex min-w-0 flex-1 flex-col items-start bg-transparent p-1 text-start text-inherit"
                                >
                                    <span dir="auto" className="w-full truncate text-sm font-medium">{titleOf(doc)}</span>
                                    {dateOf(doc) && <span className="text-xs text-muted-foreground">{dateOf(doc)}</span>}
                                </button>
                                <Button type="button" size="icon" variant="ghost" className="size-8 shrink-0" aria-label={`${t("rename")}: ${titleOf(doc)}`} title={t("rename")} onClick={() => startRename(doc)}>
                                    <Pencil className="size-4" aria-hidden />
                                </Button>
                                <Button type="button" size="icon" variant="ghost" className="size-8 shrink-0 text-destructive" aria-label={`${t("delete")}: ${titleOf(doc)}`} title={t("delete")} onClick={() => setDeleting(doc)}>
                                    <Trash2 className="size-4" aria-hidden />
                                </Button>
                            </>
                        )}
                    </li>
                ))}
            </ul>

            <MarkdownConfirmModal
                open={!!deleting}
                onClose={() => setDeleting(null)}
                title={t("delete_title")}
                message={t("delete_message", { title: deleting ? titleOf(deleting) : "" })}
                confirmLabel={t("delete")}
                onConfirm={() => deleting && deleteDocument(deleting.id)}
            />
        </CollapsibleSideCard>
    )
}
