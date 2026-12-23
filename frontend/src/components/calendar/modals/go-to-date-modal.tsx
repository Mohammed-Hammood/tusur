"use client"
import { Suspense } from "react"
import dynamic from "next/dynamic"
import { useTranslation } from "react-i18next"

// Downloaded only when the modal opens. `loading` gives it its own Suspense boundary (see ResetTimerModal).
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
})
const GoToDateForm = dynamic(() => import("./go-to-date-form").then((m) => m.GoToDateForm), { loading: () => null })

type Props = {
    open: boolean
    onClose: () => void
}

/** Opens the calendar on any date, written in the Gregorian or in the Hijri calendar. */
export function GoToDateModal({ open, onClose }: Props): JSX.Element | null {
    const { t } = useTranslation("calendar")
    if (!open) return null

    return (
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("go_to_date_title")} size="sm">
                {({ close }) => <GoToDateForm onDone={close} />}
            </ModalShell>
        </Suspense>
    )
}
