"use client"
import { useState, type KeyboardEvent, type ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { Button, Label } from "@/components/shared/shadcn-ui"

/** The lists of the selects open above the modal; Escape closes the list only, not the modal. */
export const SELECT_LIST = { className: "z-200 max-h-72", onKeyUp: (e: KeyboardEvent): void => e.stopPropagation() }

export function Field({ id, label, hint, children }: { id?: string; label: string; hint?: string; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            {children}
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
    )
}

/** Delete in two clicks: the first one asks, the second one deletes. */
export function DeleteButton({ onDelete, disabled }: { onDelete: () => void; disabled?: boolean }) {
    const { t } = useTranslation("languages")
    const [asking, setAsking] = useState(false)
    return asking ? (
        <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm">{t("own_delete_confirm")}</span>
            <Button type="button" variant="destructive" size="sm" disabled={disabled} onClick={onDelete}>{t("own_delete")}</Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setAsking(false)}>{t("own_cancel")}</Button>
        </div>
    ) : (
        <Button type="button" variant="ghost" size="sm" className="text-destructive" disabled={disabled} onClick={() => setAsking(true)}>
            {t("own_delete")}
        </Button>
    )
}
