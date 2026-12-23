"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiDeleteBinLine, RiHistoryLine } from "react-icons/ri"
import { type CalculatorT } from "../hooks"
import { Badge, Button, ScrollArea } from "@/components/shared/shadcn-ui"
import { prettify } from "@/shared/lib";
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { formatDateTime } from "@/shared/lib/datetime"

type Props = { calculator: CalculatorT }

/** Side column: calculations saved on this device. Click the expression or the result to reuse it. */
export function CalculatorHistory({ calculator: c }: Props) {
    const { t, i18n } = useTranslation()
    const [confirmClear, setConfirmClear] = useState(false)

    const formatDate = (iso: string) => formatDateTime(iso, i18n.language, "short")

    const clear = () => {
        if (!confirmClear) {
            setConfirmClear(true)
            setTimeout(() => setConfirmClear(false), 3000)
            return
        }
        c.clearHistory()
        setConfirmClear(false)
    }

    return (
        <CollapsibleSideCard title={<span className="flex items-center gap-2"><RiHistoryLine aria-hidden /> {t("history_title")}: {c.history.length}</span>} label={t("history_title")}>
            <div className="flex items-center justify-end gap-2">
                <Button
                    type="button"
                    size="sm"
                    variant={confirmClear ? "destructive" : "ghost"}
                    className="h-8 gap-1.5 px-2"
                    disabled={c.history.length === 0}
                    onClick={clear}
                >
                    <RiDeleteBinLine aria-hidden /> {t(confirmClear ? "history_clear_confirm" : "history_clear")}
                </Button>
            </div>

            {c.history.length === 0 ? (
                <div className="flex flex-col items-center gap-1 rounded-md border border-dashed p-6 text-center">
                    <p className="text-sm font-medium">{t("history_empty")}</p>
                    <p className="text-xs text-muted-foreground">{t("history_empty_hint")}</p>
                </div>
            ) : (
                <ScrollArea className="max-h-[60vh] min-[901px]:max-h-[calc(100vh-14rem)]">
                    <ul className="flex flex-col gap-2 pe-3">
                        {c.history.map(item => (
                            <li key={item.id} className="group flex flex-col gap-0.5 rounded-lg border border-solid border-border bg-muted/40 p-2.5">
                                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1.5">
                                        {formatDate(item.created)}
                                        {item.mode === "scientific" && (
                                            <Badge variant="outline" className="px-1.5 py-0 text-[10px]">{t("mode_scientific_short")}</Badge>
                                        )}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => c.removeHistoryItem(item.id)}
                                        className="w-auto bg-transparent p-0 text-inherit opacity-60 hover:opacity-100 focus-visible:opacity-100"
                                        title={t("history_remove")}
                                        aria-label={t("history_remove")}
                                    >
                                        <RiCloseLine aria-hidden />
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    dir="ltr"
                                    onClick={() => c.applyHistoryItem(item, "expression")}
                                    title={t("history_use_expression")}
                                    className="block w-full overflow-x-auto whitespace-nowrap bg-transparent p-0 text-end font-mono text-sm text-muted-foreground hover:text-foreground"
                                >
                                    {prettify(item.expression)}
                                </button>
                                <button
                                    type="button"
                                    dir="ltr"
                                    onClick={() => c.applyHistoryItem(item, "result")}
                                    title={t("history_use_result")}
                                    className="block w-full overflow-x-auto whitespace-nowrap bg-transparent p-0 text-end font-mono text-lg font-semibold text-inherit hover:text-primary"
                                >
                                    = {prettify(item.result)}
                                </button>
                            </li>
                        ))}
                    </ul>
                </ScrollArea>
            )}
        </CollapsibleSideCard>
    )
}
