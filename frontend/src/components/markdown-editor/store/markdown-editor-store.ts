import { createPersistedStore } from "@/shared/lib/persisted-store"
import { MARKDOWN_EDITOR_DOCUMENTS_LIMIT, MARKDOWN_EDITOR_SAMPLE, MARKDOWN_EDITOR_TITLE_MAX } from "../constants"
import { clampSplitRatio, contentOf, markdownEditorDefaults, repairMarkdownEditorData } from "../lib/saved-data"
import type { MarkdownDocumentT, MarkdownEditorStorageT, MarkdownEditorThemeT } from "../types"

/** Changes are written this long after the last one, so typing or moving the divider does not write on every key or mouse move. */
const SAVE_DELAY = 400

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
const now = () => new Date().toISOString()

type MarkdownEditorStore = MarkdownEditorStorageT & {
    /** False until the saved data is read on the client (the server and the first render show a skeleton). */
    ready: boolean
    /** The text of the active document. */
    content: string
    load: () => void
    setContent: (content: string) => void
    /** A new document (empty, or with the text and the name of an opened file). False when the list is full. */
    newDocument: (content?: string, title?: string) => boolean
    selectDocument: (id: string) => void
    renameDocument: (id: string, title: string) => void
    /** The last document is never deleted: it is emptied instead. */
    deleteDocument: (id: string) => void
    setSyncScroll: (syncScroll: boolean) => void
    /** While the divider moves. */
    setSplitRatio: (splitRatio: number) => void
    /** When the divider is let go. */
    commitSplitRatio: (splitRatio: number) => void
    setTheme: (theme: MarkdownEditorThemeT) => void
    /** The active document gets the sample text back. */
    reset: () => void
}

/**
 * The markdown editor: its documents and settings, saved on this device under `wot:markdown-editor`
 * (see `createPersistedStore`; writes wait for a pause and are done at once when the tab is hidden or closed).
 */
export const useMarkdownEditorStore = createPersistedStore<MarkdownEditorStore, MarkdownEditorStorageT>(
    (set, get, api) => {
        /** Replaces the documents (and maybe the active one). */
        const commit = (documents: MarkdownDocumentT[], activeId: string) =>
            set({ documents, activeId, content: contentOf(documents, activeId) })

        const defaults = markdownEditorDefaults()
        return {
            ...defaults,
            content: contentOf(defaults.documents, defaults.activeId),
            ready: false,
            load: () => {
                if (api.persist.hasHydrated()) set({ ready: true })
                else void Promise.resolve(api.persist.rehydrate()).then(() => set({ ready: true }))
            },
            setContent: (content) => {
                const { documents, activeId } = get()
                commit(documents.map((doc) => (doc.id === activeId ? { ...doc, content, updated: now() } : doc)), activeId)
            },
            newDocument: (content = "", title = "") => {
                const { documents } = get()
                if (documents.length >= MARKDOWN_EDITOR_DOCUMENTS_LIMIT) return false
                const doc: MarkdownDocumentT = { id: newId(), title: title.slice(0, MARKDOWN_EDITOR_TITLE_MAX), content, updated: now() }
                commit([doc, ...documents], doc.id)
                return true
            },
            selectDocument: (id) => {
                const { documents } = get()
                if (documents.some((doc) => doc.id === id)) commit(documents, id)
            },
            renameDocument: (id, title) => {
                const { documents, activeId } = get()
                const clean = title.trim().slice(0, MARKDOWN_EDITOR_TITLE_MAX)
                commit(documents.map((doc) => (doc.id === id ? { ...doc, title: clean } : doc)), activeId)
            },
            deleteDocument: (id) => {
                const { documents, activeId } = get()
                if (documents.length <= 1) {
                    commit(documents.map((doc) => ({ ...doc, title: "", content: "", updated: now() })), activeId)
                    return
                }
                const rest = documents.filter((doc) => doc.id !== id)
                commit(rest, activeId === id ? rest[0].id : activeId)
            },
            setSyncScroll: (syncScroll) => set({ syncScroll }),
            setSplitRatio: (splitRatio) => set({ splitRatio: clampSplitRatio(splitRatio) }),
            commitSplitRatio: (splitRatio) => set({ splitRatio: clampSplitRatio(splitRatio) }),
            setTheme: (theme) => set({ theme }),
            reset: () => {
                const { documents, activeId } = get()
                commit(documents.map((doc) => (doc.id === activeId ? { ...doc, content: MARKDOWN_EDITOR_SAMPLE, updated: now() } : doc)), activeId)
            },
        }
    },
    {
        name: "markdown-editor",
        version: 1,
        saveDelay: SAVE_DELAY,
        save: ({ documents, activeId, syncScroll, splitRatio, theme }) => ({ documents, activeId, syncScroll, splitRatio, theme }),
        repair: repairMarkdownEditorData,
        derive: ({ documents, activeId }) => ({ content: contentOf(documents, activeId) }),
    },
)

/** The active document. */
export const useActiveMarkdownDocument = (): MarkdownDocumentT | undefined =>
    useMarkdownEditorStore((state) => state.documents.find((doc) => doc.id === state.activeId))
