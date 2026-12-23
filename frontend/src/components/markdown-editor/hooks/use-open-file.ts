"use client"
import { useRef, useState, type ChangeEvent } from "react"
import { MARKDOWN_EDITOR_MAX_FILE_BYTES } from "../constants"
import { useMarkdownEditorStore } from "../store"

export type OpenFileErrorT = "file_too_large" | "documents_full" | null

/** The name of a file without its extension ("notes.md" → "notes"), used as the title of its document. */
const titleOf = (name: string) => name.replace(/\.(md|markdown|txt)$/i, "")

/**
 * Opens a .md / .txt file (picked, or dropped on the editor) as a new document, so the open one is never lost.
 * The file never leaves the browser.
 */
export function useOpenFile() {
    const inputRef = useRef<HTMLInputElement>(null)
    const [error, setError] = useState<OpenFileErrorT>(null)
    const newDocument = useMarkdownEditorStore((state) => state.newDocument)

    const openFile = async (file: File) => {
        if (file.size > MARKDOWN_EDITOR_MAX_FILE_BYTES) return setError("file_too_large")
        setError(newDocument(await file.text(), titleOf(file.name)) ? null : "documents_full")
    }

    const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        event.target.value = "" // the same file can be opened again
        if (file) void openFile(file)
    }

    return { inputRef, openPicker: () => inputRef.current?.click(), handleFile, openFile, error }
}
