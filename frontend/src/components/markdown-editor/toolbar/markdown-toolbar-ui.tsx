"use client"
import type { KeyboardEvent, RefObject } from "react"
import { useTranslation } from "react-i18next"
import {
    Bold, Code, Heading2, Italic, Link, List, ListChecks, ListOrdered, Minus, Quote, SquareCode, Strikethrough, Table,
    type LucideIcon,
} from "lucide-react"
import type { CodeEditorApi } from "@/components/html-compiler"
import { cn } from "@/shared/lib"

type ActionT = {
    key: string
    icon: LucideIcon
    /** Shown in the tooltip, e.g. "Ctrl+B". */
    shortcut?: string
    run: (editor: CodeEditorApi) => void
}

const TABLE = "| Column 1 | Column 2 |\n| -------- | -------- |\n| Text     | Text     |\n"

/** The buttons of the toolbar, in order. A `null` is a separator. */
const ACTIONS: (ActionT | null)[] = [
    { key: "tb_heading", icon: Heading2, run: (e) => e.toggleLinePrefix("## ") },
    { key: "tb_bold", icon: Bold, shortcut: "Ctrl+B", run: (e) => e.wrap("**", "**", "bold") },
    { key: "tb_italic", icon: Italic, shortcut: "Ctrl+I", run: (e) => e.wrap("*", "*", "italic") },
    { key: "tb_strike", icon: Strikethrough, run: (e) => e.wrap("~~", "~~", "text") },
    { key: "tb_code", icon: Code, shortcut: "Ctrl+E", run: (e) => e.wrap("`", "`", "code") },
    { key: "tb_link", icon: Link, shortcut: "Ctrl+K", run: (e) => e.wrap("[", "](https://)", "link") },
    null,
    { key: "tb_quote", icon: Quote, run: (e) => e.toggleLinePrefix("> ") },
    { key: "tb_bullets", icon: List, run: (e) => e.toggleLinePrefix("- ") },
    { key: "tb_numbers", icon: ListOrdered, run: (e) => e.toggleLinePrefix("1. ") },
    { key: "tb_tasks", icon: ListChecks, run: (e) => e.toggleLinePrefix("- [ ] ") },
    null,
    { key: "tb_code_block", icon: SquareCode, run: (e) => e.wrap("```\n", "\n```", "code") },
    { key: "tb_table", icon: Table, run: (e) => e.insert(TABLE, true) },
    { key: "tb_rule", icon: Minus, run: (e) => e.insert("---\n", true) },
]

const SHORTCUTS: Record<string, string> = { b: "tb_bold", i: "tb_italic", e: "tb_code", k: "tb_link" }

/** Ctrl / Cmd + B, I, E, K in the editor. Answers true when the key was one of them. */
export function handleMarkdownShortcut(event: KeyboardEvent<HTMLTextAreaElement>, editor: CodeEditorApi | null): boolean {
    if (!editor || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return false
    const key = SHORTCUTS[event.key.toLowerCase()]
    const action = ACTIONS.find((item) => item?.key === key)
    if (!action) return false
    action.run(editor)
    return true
}

/** Formatting buttons above the editor: they insert the markdown marks around the selection. */
export function MarkdownToolbar({ editor, className }: { editor: RefObject<CodeEditorApi | null>; className?: string }) {
    const { t } = useTranslation("markdown-editor")

    return (
        <div role="toolbar" aria-label={t("formatting")} className={cn("flex flex-wrap items-center gap-0.5", className)}>
            {ACTIONS.map((action, index) => {
                if (!action) return <span key={`separator-${index}`} aria-hidden className="mx-1 h-5 w-px bg-current opacity-20" />
                const label = action.shortcut ? `${t(action.key)} (${action.shortcut})` : t(action.key)
                const Icon = action.icon
                return (
                    <button
                        key={action.key}
                        type="button"
                        title={label}
                        aria-label={label}
                        // keeps the selection of the editor
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => editor.current && action.run(editor.current)}
                        // bg/width explicit: the global `button` rule paints every button grey and fit-content
                        className="flex size-7 items-center justify-center rounded bg-transparent p-0 text-inherit opacity-80 hover:bg-[color-mix(in_srgb,currentColor_15%,transparent)] hover:opacity-100 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <Icon className="size-4" aria-hidden />
                    </button>
                )
            })}
        </div>
    )
}
