"use client"
import { useDeferredValue, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { getMarkdownHeadings } from "../lib"
import { renderedHeadings, type MarkdownRefsT } from "../hooks"
import { useMarkdownEditorStore } from "../store"

/** The headings of the document: a click brings the heading into view in the editor and in the preview. */
export function MarkdownOutlineCard({ refs }: { refs: MarkdownRefsT }) {
    const { t } = useTranslation("markdown-editor")
    const content = useDeferredValue(useMarkdownEditorStore((state) => state.content))
    const headings = useMemo(() => getMarkdownHeadings(content), [content])
    const minLevel = headings.length ? Math.min(...headings.map((heading) => heading.level)) : 1

    const goTo = (index: number) => {
        refs.editor.current?.reveal(headings[index].offset)
        // the same heading in the preview (the same order; without it, the editor's scroll moves the preview)
        const element = renderedHeadings(refs.rendered.current)[index]
        const preview = refs.preview.current
        if (element && preview && renderedHeadings(refs.rendered.current).length === headings.length) {
            preview.scrollTo({ top: element.offsetTop - 8 })
        }
    }

    return (
        <CollapsibleSideCard title={t("outline")} label={t("outline")}>
            {headings.length ? (
                <nav aria-label={t("outline")}>
                    <ol className="flex max-h-80 flex-col overflow-y-auto">
                        {headings.map((heading, index) => (
                            <li key={`${heading.offset}`} style={{ paddingInlineStart: `${(heading.level - minLevel) * 12}px` }}>
                                <button
                                    type="button"
                                    onClick={() => goTo(index)}
                                    dir="auto"
                                    // bg/width explicit: the global `button` rule paints every button grey and fit-content
                                    className="w-full truncate rounded bg-transparent px-2 py-1 text-start text-sm text-inherit hover:bg-accent"
                                >
                                    {heading.text || "#"}
                                </button>
                            </li>
                        ))}
                    </ol>
                </nav>
            ) : (
                <p className="text-sm text-muted-foreground">{t("no_headings")}</p>
            )}
        </CollapsibleSideCard>
    )
}
