"use client"
import { Suspense } from "react"
import dynamic from "next/dynamic"
import { useTranslation } from "react-i18next"
import { Loader } from "@/components/shared/loaders/loader-ui"

// `loading` is not optional: without it the app-wide <Suspense> would cover the page while the chunk loads
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then(m => m.ModalShell), { loading: () => null })
const RatersList = dynamic(() => import("./raters-list").then(m => m.RatersList), {
    loading: () => <Loader size={100} minHeight={120} />,
})

type Props = {
    open: boolean
    onClose: () => void
    articleId: number
    /** Shown under the title: "Ratings: 3 · Average: 4.3". */
    description?: string
}

/** The window with the users who rated the article (its author and the admins only). */
export function RatersModal({ open, onClose, articleId, description }: Props) {
    const { t } = useTranslation("articles")
    if (!open) return null
    return (
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("ratings_title")} description={description} size="sm" expandable>
                {({ close }) => <RatersList articleId={articleId} onNavigate={close} />}
            </ModalShell>
        </Suspense>
    )
}
