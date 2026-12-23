"use client"
import { useImperativeHandle, useMemo, useRef, type ChangeEvent, type KeyboardEvent, type Ref } from "react"
import { cn } from "@/shared/lib";
import { highlightCode } from "../lib";
import type { HtmlCompilerThemeT } from "@/shared/types";
import { CODE_EDITOR_THEMES } from "../constants/code-editor-themes"

const INDENT = "  "

type Props = {
    value: string
    onChange: (value: string) => void
    theme: HtmlCompilerThemeT
    /** In px. */
    fontSize: number
    /** Ctrl+Enter (Cmd+Enter on a Mac). */
    onRun?: () => void
    ariaLabel: string
    className?: string
    /** Turns the text into highlighted HTML (escaped, with `tok-...` spans). Default: HTML / CSS / JavaScript. */
    highlight?: (code: string) => string
    /** Called when the code scrolls (e.g. to scroll a preview with it). */
    onScroll?: (scroller: HTMLDivElement) => void
    /** Called first on every key: return true when the key was handled (e.g. Ctrl+B in the markdown editor). */
    onShortcut?: (event: KeyboardEvent<HTMLTextAreaElement>) => boolean
    /** Gives the parent a way to edit the text (toolbars) and to reach the scrolled elements. */
    apiRef?: Ref<CodeEditorApi>
}

/** What a parent can do with the editor (see `apiRef`). Every change can be undone with Ctrl+Z. */
export type CodeEditorApi = {
    /** Puts `before` / `after` around the selection (or around `placeholder`, which is then selected). */
    wrap: (before: string, after: string, placeholder: string) => void
    /** Adds `prefix` at the start of every selected line, or removes it when all of them have it. */
    toggleLinePrefix: (prefix: string) => void
    /** Replaces the selection with `text` (a block starts on a new line when `block` is true). */
    insert: (text: string, block?: boolean) => void
    /** Puts the cursor at `offset` and scrolls its line into view. */
    reveal: (offset: number) => void
    /** The element that scrolls. */
    scroller: () => HTMLDivElement | null
    /** The highlighted copy of the text (its `tok-...` spans have the same positions as the text). */
    highlighted: () => HTMLPreElement | null
}

/** Start of the line that holds `position`. */
const lineStart = (text: string, position: number) => text.lastIndexOf("\n", position - 1) + 1

/**
 * Code editor with colors (like VS Code).
 *
 * A transparent <textarea> is placed over a <pre> that shows the same text highlighted. The visitor types
 * in the textarea (so the cursor, selection, undo, copy/paste and mobile keyboards are the native ones)
 * and sees the colored text under it. Both have the same font, spacing and wrapping, so the text lines up.
 *
 * Extras: Tab / Shift+Tab indent and un-indent, Enter keeps the indentation, Ctrl+Enter runs the code.
 */
export function CodeEditor({ value, onChange, theme, fontSize, onRun, ariaLabel, className, highlight = highlightCode, onScroll, onShortcut, apiRef }: Props) {
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const scrollerRef = useRef<HTMLDivElement>(null)
    const preRef = useRef<HTMLPreElement>(null)
    const colors = CODE_EDITOR_THEMES[theme]

    // a last empty line needs one more line break in the <pre> to keep the same height as the textarea
    const highlighted = useMemo(() => highlight(value) + (value.endsWith("\n") ? "\n" : ""), [value, highlight])

    /**
     * Replaces text through the browser, so Ctrl+Z still undoes it (execCommand is old but is the only way to do that).
     * Falls back to a plain replacement where it is not available.
     */
    const replace = (start: number, end: number, text: string, selectStart: number, selectEnd: number) => {
        const element = textareaRef.current
        if (!element) return
        element.focus()
        element.setSelectionRange(start, end)
        const done = typeof document.execCommand === "function" && document.execCommand("insertText", false, text)
        if (!done) {
            element.setRangeText(text, start, end, "end")
            onChange(element.value)
        }
        element.setSelectionRange(selectStart, selectEnd)
    }

    const indentSelection = (element: HTMLTextAreaElement, outdent: boolean) => {
        const { selectionStart, selectionEnd, value: text } = element
        const start = lineStart(text, selectionStart)
        // a selection that ends at the very start of a line doesn't include that line
        const lastChar = selectionEnd > selectionStart && text[selectionEnd - 1] === "\n" ? selectionEnd - 1 : selectionEnd
        const endIndex = text.indexOf("\n", lastChar)
        const end = endIndex === -1 ? text.length : endIndex
        const lines = text.slice(start, end).split("\n")

        let firstDelta = 0
        let totalDelta = 0
        const changed = lines.map((line, index) => {
            let next = line
            if (!outdent) next = INDENT + line
            else if (line.startsWith(INDENT)) next = line.slice(INDENT.length)
            else if (line.startsWith("\t") || line.startsWith(" ")) next = line.slice(1)
            const delta = next.length - line.length
            if (index === 0) firstDelta = delta
            totalDelta += delta
            return next
        })
        const nextStart = Math.max(start, selectionStart + firstDelta)
        replace(start, end, changed.join("\n"), nextStart, Math.max(nextStart, selectionEnd + totalDelta))
    }

    useImperativeHandle(apiRef, () => ({
        wrap: (before, after, placeholder) => {
            const element = textareaRef.current
            if (!element) return
            const { selectionStart: start, selectionEnd: end, value: text } = element
            const inner = text.slice(start, end) || placeholder
            replace(start, end, before + inner + after, start + before.length, start + before.length + inner.length)
        },
        toggleLinePrefix: (prefix) => {
            const element = textareaRef.current
            if (!element) return
            const { selectionStart, selectionEnd, value: text } = element
            const start = lineStart(text, selectionStart)
            const endIndex = text.indexOf("\n", selectionEnd)
            const end = endIndex === -1 ? text.length : endIndex
            const lines = text.slice(start, end).split("\n")
            const remove = lines.every((line) => line.startsWith(prefix))
            const changed = lines.map((line) => (remove ? line.slice(prefix.length) : prefix + line)).join("\n")
            replace(start, end, changed, start, start + changed.length)
        },
        insert: (insertText, block = false) => {
            const element = textareaRef.current
            if (!element) return
            const { selectionStart: start, selectionEnd: end, value: text } = element
            const before = block && start > 0 && text[start - 1] !== "\n" ? "\n\n" : ""
            const full = before + insertText
            replace(start, end, full, start + full.length, start + full.length)
        },
        reveal: (offset) => {
            const element = textareaRef.current
            const scroller = scrollerRef.current
            if (!element || !scroller) return
            element.focus({ preventScroll: true })
            element.setSelectionRange(offset, offset)
            // the line's place: the share of the text before it (the lines wrap, so it is close, not exact)
            const total = Math.max(1, element.value.length)
            scroller.scrollTop = Math.max(0, (offset / total) * scroller.scrollHeight - scroller.clientHeight / 3)
        },
        scroller: () => scrollerRef.current,
        highlighted: () => preRef.current,
    }))

    const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.nativeEvent.isComposing) return
        if (onShortcut?.(event)) {
            event.preventDefault()
            return
        }
        const element = event.currentTarget

        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault()
            onRun?.()
            return
        }

        if (event.key === "Tab" && !event.ctrlKey && !event.altKey && !event.metaKey) {
            event.preventDefault()
            const { selectionStart, selectionEnd, value: text } = element
            const multiline = text.slice(selectionStart, selectionEnd).includes("\n")
            if (multiline || event.shiftKey) indentSelection(element, event.shiftKey)
            else replace(selectionStart, selectionEnd, INDENT, selectionStart + INDENT.length, selectionStart + INDENT.length)
            return
        }

        if (event.key === "Enter" && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey) {
            event.preventDefault()
            const { selectionStart, selectionEnd, value: text } = element
            const start = lineStart(text, selectionStart)
            const indent = /^[ \t]*/.exec(text.slice(start, selectionStart))?.[0] ?? ""
            // one level deeper after an opening bracket
            const deeper = /[{([]\s*$/.test(text.slice(start, selectionStart)) ? INDENT : ""
            const insert = "\n" + indent + deeper
            const position = selectionStart + insert.length
            replace(selectionStart, selectionEnd, insert, position, position)
        }
    }

    return (
        <div className={cn("relative h-full min-h-0", colors.surface, className)} dir="ltr">
            <div ref={scrollerRef} className="absolute inset-0 overflow-auto" onScroll={onScroll ? (event) => onScroll(event.currentTarget) : undefined}>
                <div className="relative min-h-full">
                    <pre
                        ref={preRef}
                        aria-hidden
                        className={cn(
                            "pointer-events-none m-0 whitespace-pre-wrap wrap-break-word p-3 font-mono leading-relaxed [font-variant-ligatures:none] tab-2",
                            colors.tokens,
                        )}
                        style={{ fontSize }}
                        // safe: the highlighter escapes the code, only its own <span> tags are added
                        dangerouslySetInnerHTML={{ __html: highlighted }}
                    />
                    <textarea
                        ref={textareaRef}
                        value={value}
                        aria-label={ariaLabel}
                        spellCheck={false}
                        autoCapitalize="off"
                        autoComplete="off"
                        autoCorrect="off"
                        wrap="soft"
                        onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value)}
                        onKeyDown={onKeyDown}
                        className={cn(
                            "absolute inset-0 m-0 h-full w-full resize-none overflow-hidden whitespace-pre-wrap wrap-break-word border-0 bg-transparent p-3 font-mono leading-relaxed text-transparent outline-hidden [font-variant-ligatures:none] tab-2",
                            colors.caret,
                            colors.selection,
                        )}
                        style={{ fontSize }}
                    />
                </div>
            </div>
        </div>
    )
}
