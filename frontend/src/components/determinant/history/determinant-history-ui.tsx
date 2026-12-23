"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiDeleteBinLine, RiHistoryLine } from "react-icons/ri"
import { type DeterminantT } from "../hooks"
import { Badge, Button, ScrollArea } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { formatDateTime } from "@/shared/lib/datetime"

type Props = { determinant: DeterminantT }

/** Recent calculations saved on this device. Click one to put its matrix back on the page. */
export function DeterminantHistory({ determinant: d }: Props) {
    const { t, i18n } = useTranslation()
    const [confirmClear, setConfirmClear] = useState(false)

    const formatDate = (iso: string) => formatDateTime(iso, i18n.language, "short")

    const clear = () => {
        if (!confirmClear) {
            setConfirmClear(true)
            setTimeout(() => setConfirmClear(false), 3000)
            return
        }
        d.clearHistory()
        setConfirmClear(false)
    }

    return (
        <CollapsibleSideCard title={<span className="flex items-center gap-2"><RiHistoryLine aria-hidden /> {t("history_title")}: {d.history.length}</span>} label={t("history_title")}>
            <div className="flex items-center justify-end gap-2">
                <Button
                    type="button"
                    size="sm"
                    variant={confirmClear ? "destructive" : "ghost"}
                    className="h-8 gap-1.5 px-2"
                    disabled={d.history.length === 0}
                    onClick={clear}
                >
                    <RiDeleteBinLine aria-hidden /> {t(confirmClear ? "history_clear_confirm" : "history_clear")}
                </Button>
            </div>

            {d.history.length === 0 ? (
                <div className="flex flex-col items-center gap-1 rounded-md border border-dashed p-6 text-center">
                    <p className="text-sm font-medium">{t("history_empty")}</p>
                    <p className="text-xs text-muted-foreground">{t("history_empty_hint")}</p>
                </div>
            ) : (
                <ScrollArea className="max-h-[60vh] min-[901px]:max-h-[calc(100vh-30rem)]">
                    <ul className="flex flex-col gap-2 pe-3">
                        {d.history.map(item => (
                            <li key={item.id} className="flex flex-col gap-0.5 rounded-md border p-2">
                                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1.5">
                                        {formatDate(item.created)}
                                        <Badge variant="outline" className="px-1.5 py-0 text-[10px]" dir="ltr">
                                            {t("matrix_size", { size: item.size })}
                                        </Badge>
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => d.removeHistoryItem(item.id)}
                                        className="opacity-60 hover:opacity-100 focus-visible:opacity-100"
                                        title={t("history_remove")}
                                        aria-label={t("history_remove")}
                                    >
                                        <RiCloseLine aria-hidden />
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    dir="ltr"
                                    onClick={() => d.applyHistoryItem(item)}
                                    title={t("history_use")}
                                    className="overflow-x-auto whitespace-nowrap text-end font-mono text-lg font-semibold hover:text-primary"
                                >
                                    det = {item.result}
                                </button>
                            </li>
                        ))}
                    </ul>
                </ScrollArea>
            )}
        </CollapsibleSideCard>
    )
}
