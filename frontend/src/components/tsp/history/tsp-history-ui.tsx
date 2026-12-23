"use client"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiDeleteBinLine, RiHistoryLine } from "react-icons/ri"
import { Button } from "@/components/shared/shadcn-ui"
import { cn, getFormatedDateTime, timeAgo } from "@/shared/lib";
import { TSP_HISTORY_LIMIT } from "../constants";
import { TSP_LETTERS } from "../constants"
import type { TspT } from "../hooks"
import { CollapsibleSideCard } from "@/components/shared/side-card"

type Props = { tsp: TspT }

/** Recent actions: the last calculations saved on this device, under the side settings. */
export function TspHistory({ tsp }: Props) {
    const { t, i18n } = useTranslation()
    const { history, activeHistoryId } = tsp
    const [confirmClear, setConfirmClear] = useState(false)

    useEffect(() => {
        if (!confirmClear) return
        const id = setTimeout(() => setConfirmClear(false), 3000)
        return () => clearTimeout(id)
    }, [confirmClear])

    const clear = () => {
        if (!confirmClear) return setConfirmClear(true)
        tsp.clearHistory()
        setConfirmClear(false)
    }

    return (
        <CollapsibleSideCard title={<span className="flex items-center gap-2"><RiHistoryLine aria-hidden /> {t("history_title")}</span>} label={t("history_title")}>
            <div className="flex items-center justify-end gap-2">
                <Button
                    type="button"
                    size="sm"
                    variant={confirmClear ? "destructive" : "ghost"}
                    className="h-8 gap-1.5 px-2"
                    disabled={history.length === 0}
                    onClick={clear}
                >
                    <RiDeleteBinLine aria-hidden /> {t(confirmClear ? "history_clear_confirm" : "history_clear")}
                </Button>
            </div>
            <p className="-mt-1 text-xs text-muted-foreground">{t("history_hint", { count: TSP_HISTORY_LIMIT })}</p>

            {history.length === 0 ? (
                <div className="flex flex-col items-center gap-1 rounded-md border border-dashed p-6 text-center">
                    <p className="text-sm font-medium">{t("history_empty")}</p>
                    <p className="text-xs text-muted-foreground">{t("history_empty_hint")}</p>
                </div>
            ) : (
                <ul className="flex max-h-[min(45vh,26rem)] flex-col gap-2 overflow-y-auto pe-0.5">
                    {history.map(item => {
                        const isActive = item.id === activeHistoryId
                        const path = item.final_path.map(city => TSP_LETTERS[city]).join(" → ")
                        return (
                            <li
                                key={item.id}
                                className={cn(
                                    "relative rounded-md border transition-colors hover:border-highlight",
                                    isActive && "border-highlight bg-highlight/5",
                                )}
                            >
                                <button
                                    type="button"
                                    onClick={() => tsp.applyHistory(item)}
                                    title={t("history_apply")}
                                    aria-current={isActive ? "true" : undefined}
                                    className="flex w-full flex-col gap-0.5 rounded-md p-2 pe-8 text-start focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <span dir="ltr" className="truncate text-start text-sm font-semibold">{path}</span>
                                    <span className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                                        <span>{t("history_cost", { cost: item.minimum_cost })}</span>
                                        <span>{t("history_cities", { count: item.cities_number })}</span>
                                    </span>
                                    <span className="text-[11px] text-muted-foreground/80" title={getFormatedDateTime(item.updated)}>
                                        {timeAgo(item.updated, i18n.language)}
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => tsp.removeFromHistory(item.id)}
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
        </CollapsibleSideCard>
    )
}
