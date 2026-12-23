"use client"
import { useCallback, useDeferredValue, useMemo, useRef, useState, type DragEvent } from "react"
import { useTranslation } from "react-i18next"
import { CODE_EDITOR_THEMES, CodeEditor, ResizableSplit } from "@/components/html-compiler"
import { MARKDOWN_CONTENT_CLASSES, MarkdownRenderer } from "@/components/shared/markdown"
import { useMediaQuery } from "@/components/shared/hooks/useMediaQuery"
import { Card, Skeleton, Tabs, TabsList, TabsTrigger } from "@/components/shared/shadcn-ui"
import { MARKDOWN_EDITOR_SPLIT_MAX, MARKDOWN_EDITOR_SPLIT_MIN } from "../constants"
import { useSettingsStore } from "@/shared/store"
import { cn } from "@/shared/lib"
import { anchors, getTextStats, highlightMarkdown, mapScroll, resolveEditorTheme } from "../lib"
import { renderedHeadings, useOpenFile, type MarkdownRefsT } from "../hooks"
import { handleMarkdownShortcut, MarkdownToolbar } from "../toolbar"
import { useMarkdownEditorStore } from "../store"

/** Below this width the editor and the preview are two tabs. */
const NARROW_SCREEN_QUERY = "(max-width: 800px)"
const EDITOR_FONT_SIZE = 15
/** After one side is scrolled by the other one, its own scroll events are ignored this long (no ping-pong). */
const SYNC_ECHO_MS = 80

type SideT = "editor" | "preview"

/**
 * The editor and the live preview side by side with a divider (two tabs on small screens).
 * A .md file dropped on the editor opens as a new document.
 */
export function MarkdownWorkspace({ refs }: { refs: MarkdownRefsT }) {
    const { editor: editorRef, preview: previewRef, rendered: renderedRef } = refs
    const { t } = useTranslation("markdown-editor")
    const ready = useMarkdownEditorStore((state) => state.ready)
    const content = useMarkdownEditorStore((state) => state.content)
    const activeId = useMarkdownEditorStore((state) => state.activeId)
    const themeSetting = useMarkdownEditorStore((state) => state.theme)
    const splitRatio = useMarkdownEditorStore((state) => state.splitRatio)
    const { setContent, setSplitRatio, commitSplitRatio } = useMarkdownEditorStore.getState()
    const cards = useSettingsStore((state) => state.settings.cards)
    const bodyBackground = useSettingsStore((state) => state.settings.body.backgroundColor)
    const narrow = useMediaQuery(NARROW_SCREEN_QUERY)
    const [tab, setTab] = useState<SideT>("editor")
    const [dragOver, setDragOver] = useState(false)
    const { openFile, error: fileError } = useOpenFile()

    // typing stays smooth in long documents: the preview and the counts catch up when React has time
    const shown = useDeferredValue(content)
    const stats = useMemo(() => getTextStats(shown), [shown])
    const theme = resolveEditorTheme(themeSetting, cards, bodyBackground)

    // The other side follows the scrolled one, heading by heading (see mapScroll).
    const echo = useRef<{ side: SideT; until: number } | null>(null)
    const sync = useCallback((from: SideT) => {
        if (!useMarkdownEditorStore.getState().syncScroll) return
        if (echo.current && echo.current.side === from && performance.now() < echo.current.until) return
        const editorScroller = refs.editor.current?.scroller()
        const preview = refs.preview.current
        if (!editorScroller || !preview) return

        const editorMax = editorScroller.scrollHeight - editorScroller.clientHeight
        const previewMax = preview.scrollHeight - preview.clientHeight
        // the headings of the editor are its `tok-keyword` lines; their tops are in the scrolled content's coordinates
        const editorTops = Array.from(refs.editor.current?.highlighted()?.querySelectorAll<HTMLElement>(".tok-keyword") ?? []).map((el) => el.offsetTop)
        const previewTops = renderedHeadings(refs.rendered.current).map((el) => el.offsetTop)
        const editorAnchors = anchors(editorTops, editorMax)
        const previewAnchors = anchors(previewTops, previewMax)

        const [source, target, fromAnchors, toAnchors, fromMax, toMax] = from === "editor"
            ? [editorScroller, preview, editorAnchors, previewAnchors, editorMax, previewMax]
            : [preview, editorScroller, previewAnchors, editorAnchors, previewMax, editorMax]
        echo.current = { side: from === "editor" ? "preview" : "editor", until: performance.now() + SYNC_ECHO_MS }
        target.scrollTo({ top: mapScroll(source.scrollTop, fromAnchors, toAnchors, fromMax, toMax) })
    }, [refs])

    const onDrop = (event: DragEvent<HTMLDivElement>) => {
        setDragOver(false)
        const file = event.dataTransfer.files?.[0]
        if (!file) return
        event.preventDefault()
        void openFile(file)
    }
    const onDragOver = (event: DragEvent<HTMLDivElement>) => {
        if (!Array.from(event.dataTransfer.types).includes("Files")) return
        event.preventDefault()
        setDragOver(true)
    }

    if (!ready) return <Skeleton className="h-[75dvh] w-full rounded-lg" />

    const colors = CODE_EDITOR_THEMES[theme]
    const barClass = cn("flex min-h-9 flex-none flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b px-2 py-1 text-xs font-medium", colors.bar)

    const editor = (
        <div
            className={cn("relative flex h-full flex-col", dragOver && "outline-dashed outline-2 -outline-offset-4 outline-primary")}
            onDragOver={onDragOver}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
        >
            <div className={barClass}>
                <MarkdownToolbar editor={editorRef} />
                <span className="ms-auto whitespace-nowrap opacity-80" aria-live="polite">
                    {t("stats", { words: stats.words, minutes: stats.minutes })}
                </span>
            </div>
            <CodeEditor
                // a new document starts with a new editor (its own undo history)
                key={activeId}
                apiRef={editorRef}
                value={content}
                onChange={setContent}
                theme={theme}
                fontSize={EDITOR_FONT_SIZE}
                ariaLabel={t("editor")}
                highlight={highlightMarkdown}
                onScroll={() => sync("editor")}
                onShortcut={(event) => handleMarkdownShortcut(event, refs.editor.current)}
                className="flex-1"
            />
            {(dragOver || fileError) && (
                <p role={fileError ? "alert" : undefined} className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto w-fit rounded bg-primary px-3 py-1 text-xs text-primary-foreground">
                    {dragOver ? t("drop_file") : t(fileError ?? "")}
                </p>
            )}
        </div>
    )

    const preview = (
        <div className="flex h-full flex-col">
            <div className="flex min-h-9 flex-none items-center border-b px-3 text-xs font-medium text-muted-foreground">{t("preview")}</div>
            <div ref={previewRef} onScroll={() => sync("preview")} className="relative min-h-0 flex-1 overflow-auto p-5">
                <div
                    ref={renderedRef}
                    className={MARKDOWN_CONTENT_CLASSES}
                    style={{ "--article-font-size": "16px" } as React.CSSProperties}
                >
                    <MarkdownRenderer content={shown} />
                </div>
            </div>
        </div>
    )

    if (narrow) {
        return (
            <Card className="flex h-[75dvh] min-h-[420px] flex-col overflow-hidden bg-card p-0 text-card-foreground">
                <Tabs value={tab} onValueChange={(value) => setTab(value as SideT)} className="flex-none p-2">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="editor">{t("editor")}</TabsTrigger>
                        <TabsTrigger value="preview">{t("preview")}</TabsTrigger>
                    </TabsList>
                </Tabs>
                {/* both stay mounted: the outline, the copy and the PDF export read the preview */}
                <div className={cn("min-h-0 flex-1", tab !== "editor" && "hidden")}>{editor}</div>
                <div className={cn("min-h-0 flex-1", tab !== "preview" && "hidden")}>{preview}</div>
            </Card>
        )
    }

    return (
        <Card className="h-[75dvh] min-h-[420px] overflow-hidden bg-card p-0 text-card-foreground">
            <ResizableSplit
                direction="horizontal"
                ratio={splitRatio}
                minRatio={MARKDOWN_EDITOR_SPLIT_MIN}
                maxRatio={MARKDOWN_EDITOR_SPLIT_MAX}
                onRatioChange={setSplitRatio}
                onRatioCommit={commitSplitRatio}
                onReset={() => commitSplitRatio(50)}
                label={t("resize_panes")}
                className="h-full"
                first={editor}
                second={preview}
            />
        </Card>
    )
}
