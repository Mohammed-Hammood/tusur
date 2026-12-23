"use client"
import { useRef, type RefObject } from "react"
import type { CodeEditorApi } from "@/components/html-compiler"

/** The elements the cards of the page share: the editor, the scrolled preview and the rendered markdown in it. */
export type MarkdownRefsT = {
    editor: RefObject<CodeEditorApi | null>
    preview: RefObject<HTMLDivElement | null>
    rendered: RefObject<HTMLDivElement | null>
}

export function useMarkdownRefs(): MarkdownRefsT {
    const editor = useRef<CodeEditorApi | null>(null)
    const preview = useRef<HTMLDivElement | null>(null)
    const rendered = useRef<HTMLDivElement | null>(null)
    return { editor, preview, rendered }
}

/** The h1..h6 of the rendered markdown, in order. */
export const renderedHeadings = (rendered: HTMLElement | null): HTMLElement[] =>
    rendered ? Array.from(rendered.querySelectorAll<HTMLElement>("h1, h2, h3, h4, h5, h6")) : []
