import {
    MARKDOWN_EDITOR_DOCUMENTS_LIMIT,
    MARKDOWN_EDITOR_SAMPLE,
    MARKDOWN_EDITOR_SPLIT_MAX,
    MARKDOWN_EDITOR_SPLIT_MIN,
    MARKDOWN_EDITOR_TITLE_MAX,
} from "../constants"
import type { MarkdownDocumentT, MarkdownEditorStorageT, MarkdownEditorThemeT } from "../types"

/** The first visit: one document with the sample text. */
export const markdownEditorDefaults = (): MarkdownEditorStorageT => ({
    documents: [{ id: "welcome", title: "", content: MARKDOWN_EDITOR_SAMPLE, updated: "" }],
    activeId: "welcome",
    syncScroll: true,
    splitRatio: 50,
    theme: "auto",
})

const THEMES: readonly MarkdownEditorThemeT[] = ["auto", "light", "dark"]

export const clampSplitRatio = (value: number) => Math.min(MARKDOWN_EDITOR_SPLIT_MAX, Math.max(MARKDOWN_EDITOR_SPLIT_MIN, value))

const repairDocument = (doc: unknown): MarkdownDocumentT | null => {
    if (!doc || typeof doc !== "object") return null
    const d = doc as Partial<Record<keyof MarkdownDocumentT, unknown>>
    if (typeof d.id !== "string" || !d.id || typeof d.content !== "string") return null
    return {
        id: d.id,
        title: typeof d.title === "string" ? d.title.slice(0, MARKDOWN_EDITOR_TITLE_MAX) : "",
        content: d.content,
        updated: typeof d.updated === "string" ? d.updated : "",
    }
}

/**
 * Anything read from the storage (nothing, an older version, a hand-edited value...) -> valid saved data:
 * at least one document, at most MARKDOWN_EDITOR_DOCUMENTS_LIMIT, and an active one that exists.
 */
export function repairMarkdownEditorData(saved: unknown): MarkdownEditorStorageT {
    const defaults = markdownEditorDefaults()
    const data = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof MarkdownEditorStorageT, unknown>>
    const repaired = (Array.isArray(data.documents) ? data.documents : [])
        .map(repairDocument)
        .filter((doc): doc is MarkdownDocumentT => doc !== null)
        .slice(0, MARKDOWN_EDITOR_DOCUMENTS_LIMIT)
    const documents = repaired.length ? repaired : defaults.documents
    return {
        documents,
        activeId: documents.some(doc => doc.id === data.activeId) ? (data.activeId as string) : documents[0].id,
        syncScroll: typeof data.syncScroll === "boolean" ? data.syncScroll : defaults.syncScroll,
        splitRatio: typeof data.splitRatio === "number" && Number.isFinite(data.splitRatio) ? clampSplitRatio(data.splitRatio) : defaults.splitRatio,
        theme: THEMES.includes(data.theme as MarkdownEditorThemeT) ? (data.theme as MarkdownEditorThemeT) : defaults.theme,
    }
}

/** The text of a document ("" when there is none with that id). */
export const contentOf = (documents: MarkdownDocumentT[], id: string) => documents.find(doc => doc.id === id)?.content ?? ""
