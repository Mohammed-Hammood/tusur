// Types used only by the markdown editor mini-app.
import type { HtmlCompilerThemeT } from "@/shared/types"

export type MarkdownDocumentT = {
    id: string;
    /** Empty: "Untitled" in the language of the interface. */
    title: string;
    content: string;
    /** ISO date of the last change. */
    updated: string;
}

/** "auto": light or dark from the colors the visitor chose for the cards of the site. */
export type MarkdownEditorThemeT = "auto" | HtmlCompilerThemeT;

/** What is saved on this device (under `wot:markdown-editor`). */
export type MarkdownEditorStorageT = {
    /** Never empty. */
    documents: MarkdownDocumentT[];
    /** The document in the editor (always one of `documents`). */
    activeId: string;
    /** The editor and the preview scroll together. */
    syncScroll: boolean;
    /** Share of the editor in the editor/preview split, in percent. */
    splitRatio: number;
    theme: MarkdownEditorThemeT;
}
