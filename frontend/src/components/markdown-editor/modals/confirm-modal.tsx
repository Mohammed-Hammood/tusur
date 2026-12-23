"use client"
import { Suspense } from "react"
import dynamic from "next/dynamic"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/shared/shadcn-ui"

// Downloaded only when the modal opens. `loading` gives it its own Suspense boundary (see ResetTimerModal).
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
})

type Props = {
    open: boolean
    onClose: () => void
    title: string
    message: string
    confirmLabel: string
    onConfirm: () => void
}

/** Asks before something that cannot be undone (reset the text, delete a document). */
export function MarkdownConfirmModal({ open, onClose, title, message, confirmLabel, onConfirm }: Props): JSX.Element | null {
    const { t } = useTranslation("markdown-editor")
    if (!open) return null

    return (
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={title} size="xs">
                {({ close }) => (
                    <div className="flex flex-col gap-4 p-2">
                        <p>{message}</p>
                        <div className="flex flex-wrap gap-2">
                            <Button type="button" variant="destructive" onClick={() => { onConfirm(); close() }}>
                                {confirmLabel}
                            </Button>
                            <Button type="button" variant="outline" onClick={close}>
                                {t("cancel")}
                            </Button>
                        </div>
                    </div>
                )}
            </ModalShell>
        </Suspense>
    )
}
