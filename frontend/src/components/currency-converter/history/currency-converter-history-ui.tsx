"use client"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { RiArrowRightLine, RiCloseLine, RiDeleteBinLine, RiHistoryLine } from "react-icons/ri"
import { Button } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { CURRENCY_HISTORY_LIMIT } from "../constants";
import { cn, getFormatedDateTime, timeAgo } from "@/shared/lib";
import { CLEAR_CONFIRM_MS } from "../constants"
import type { CurrencyConverterT } from "../hooks"
import { formatCurrencyAmount, formatCurrencyNumber, formatCurrencyRate } from "../lib";

type Props = { converter: CurrencyConverterT }

/** Recent actions: the last conversions saved on this device, under the side settings. */
export function CurrencyConverterHistory({ converter: c }: Props) {
    const { t, i18n } = useTranslation("currency-converter")
    const { history, activeHistoryId } = c
    const [confirmClear, setConfirmClear] = useState(false)

    useEffect(() => {
        if (!confirmClear) return
        const id = setTimeout(() => setConfirmClear(false), CLEAR_CONFIRM_MS)
        return () => clearTimeout(id)
    }, [confirmClear])

    const clear = () => {
        if (!confirmClear) return setConfirmClear(true)
        c.clearHistory()
        setConfirmClear(false)
    }

    return (
        <CollapsibleSideCard title={<span className="flex items-center gap-2"><RiHistoryLine aria-hidden /> {t("history_title")}</span>} label={t("history_title")}>
            <p className="text-xs text-muted-foreground">{t("history_hint", { count: CURRENCY_HISTORY_LIMIT })}</p>

            {history.length === 0 ? (
                <div className="flex flex-col items-center gap-1 rounded-md border border-dashed border-border p-6 text-center">
                    <p className="text-sm font-medium">{t("history_empty")}</p>
                    <p className="text-xs text-muted-foreground">{t("history_empty_hint")}</p>
                </div>
            ) : (
                <ul className="flex max-h-[min(45vh,26rem)] flex-col gap-2 overflow-y-auto pe-0.5">
                    {history.map(item => {
                        const isActive = item.id === activeHistoryId
                        return (
                            <li
                                key={item.id}
                                className={cn(
                                    "relative rounded-md border border-border transition-colors hover:border-highlight",
                                    isActive && "border-highlight bg-highlight/5",
                                )}
                            >
                                <button
                                    type="button"
                                    onClick={() => c.applyHistory(item)}
                                    title={t("history_apply")}
                                    aria-current={isActive ? "true" : undefined}
                                    className="flex w-full flex-col items-start gap-0.5 rounded-md p-2 pe-8 text-start focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <span dir="ltr" className="flex flex-wrap items-center gap-x-1.5 text-start text-sm font-semibold [direction:ltr]">
                                        <span>{formatCurrencyAmount(item.amount, i18n.language)} {item.from}</span>
                                        <RiArrowRightLine aria-hidden className="shrink-0 opacity-50" />
                                        <span>{formatCurrencyNumber(item.result, i18n.language, c.decimals)} {item.to}</span>
                                    </span>
                                    <span dir="ltr" className="max-w-full truncate text-start text-xs text-muted-foreground [direction:ltr] [unicode-bidi:isolate]">
                                        {t("history_rate", {
                                            from: item.from,
                                            to: item.to,
                                            rate: formatCurrencyRate(item.rate, i18n.language),
                                        })}
                                    </span>
                                    <span className="text-[11px] text-muted-foreground/80" title={getFormatedDateTime(item.created)}>
                                        {timeAgo(item.created, i18n.language)}
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => c.removeFromHistory(item.id)}
                                    title={t("history_remove")}
                                    aria-label={t("history_remove")}
                                    className="absolute inset-e-1.5 top-1.5 rounded-sm p-0.5 opacity-60 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <RiCloseLine aria-hidden />
                                </button>
                            </li>
                        )
                    })}
                </ul>
            )}

            {history.length > 0 && (
                <Button
                    type="button"
                    size="sm"
                    variant={confirmClear ? "destructive" : "outline"}
                    className="gap-1.5 self-start"
                    onClick={clear}
                >
                    <RiDeleteBinLine aria-hidden /> {t(confirmClear ? "history_clear_confirm" : "history_clear")}
                </Button>
            )}
        </CollapsibleSideCard>
    )
}
