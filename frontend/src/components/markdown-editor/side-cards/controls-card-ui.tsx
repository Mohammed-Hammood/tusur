"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"
import { Code2, Copy, Download, FileDown, FolderOpen, Newspaper, RotateCcw } from "lucide-react"
import { useAuth } from "@/components/shared/hooks"
import { Button } from "@/components/shared/shadcn-ui"
import { ControlPanelCard } from "@/components/shared/side-card"
import { ARTICLE_DRAFT_QUERY, ARTICLE_DRAFT_STORAGE_KEY } from "@/shared/constants"
import { AppRoutes } from "@/shared/routes"
import { useCopyStatus, useOpenFile, type MarkdownRefsT } from "../hooks"
import { copyHtml, downloadMarkdown, printMarkdown } from "../lib"
import { MarkdownConfirmModal } from "../modals"
import { useActiveMarkdownDocument, useMarkdownEditorStore } from "../store"

/** Open, download, copy (markdown or HTML), export as PDF, send to the articles, reset to the sample. */
export function MarkdownControlsCard({ refs }: { refs: MarkdownRefsT }) {
    const { t } = useTranslation("markdown-editor")
    const router = useRouter()
    const { isAdmin } = useAuth()
    const active = useActiveMarkdownDocument()
    const reset = useMarkdownEditorStore((state) => state.reset)
    const { inputRef, openPicker, handleFile, error } = useOpenFile()
    const copyMarkdown = useCopyStatus("copy_markdown")
    const copyRendered = useCopyStatus("copy_html")
    const [isResetOpen, setResetOpen] = useState(false)

    const title = active?.title || t("untitled")
    const content = () => useMarkdownEditorStore.getState().content

    const onCopyMarkdown = () => copyMarkdown.run(async () => {
        try {
            await navigator.clipboard.writeText(content())
            return true
        } catch {
            return false
        }
    })
    const onCopyHtml = () => copyRendered.run(async () => !!refs.rendered.current && copyHtml(refs.rendered.current))
    const exportPdf = () => refs.rendered.current && printMarkdown(refs.rendered.current, title)
    const useAsArticle = () => {
        try {
            sessionStorage.setItem(ARTICLE_DRAFT_STORAGE_KEY, JSON.stringify({ title: active?.title ?? "", content: content() }))
        } catch {
            return
        }
        router.push(`${AppRoutes.articles}?${ARTICLE_DRAFT_QUERY}=markdown`)
    }

    const button = "gap-2"
    return (
        <ControlPanelCard>
            <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" className={button} onClick={openPicker}><FolderOpen className="size-4" aria-hidden />{t("open_file")}</Button>
                <input ref={inputRef} type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" onChange={handleFile} hidden />
                <Button type="button" variant="outline" className={button} onClick={() => downloadMarkdown(title, content())}><Download className="size-4" aria-hidden />{t("download_md")}</Button>
                <Button type="button" variant="outline" className={button} onClick={onCopyMarkdown}><Copy className="size-4" aria-hidden />{t(copyMarkdown.status)}</Button>
                <Button type="button" variant="outline" className={button} onClick={onCopyHtml}><Code2 className="size-4" aria-hidden />{t(copyRendered.status)}</Button>
                <Button type="button" variant="outline" className={button} onClick={exportPdf}><FileDown className="size-4" aria-hidden />{t("export_pdf")}</Button>
                {isAdmin && (
                    <Button type="button" variant="outline" className={button} onClick={useAsArticle}><Newspaper className="size-4" aria-hidden />{t("use_as_article")}</Button>
                )}
                <Button type="button" variant="destructive" className={button} onClick={() => setResetOpen(true)}><RotateCcw className="size-4" aria-hidden />{t("reset")}</Button>
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{t(error)}</p>}
            <MarkdownConfirmModal
                open={isResetOpen}
                onClose={() => setResetOpen(false)}
                title={t("reset_title")}
                message={t("reset_message")}
                confirmLabel={t("reset")}
                onConfirm={reset}
            />
        </ControlPanelCard>
    )
}
