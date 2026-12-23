"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiDeleteBinLine, RiHistoryLine, RiMapPin2Line } from "react-icons/ri"
import { Button } from "@/components/shared/shadcn-ui"
import { PRAYER_TIMES_HISTORY_LIMIT } from "../constants";
import { PRAYER_METHODS } from "../constants"
import { cn } from "@/shared/lib/cn"
import type { PrayerTimesT } from "../queries/prayer-times-query"
import { countryName } from "../filters"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { formatDateTime } from "@/shared/lib/datetime"

type Props = { prayer: PrayerTimesT }

/** Right column: the last searches saved on this device. Click one to use its filters again. */
export function PrayerTimesHistory({ prayer }: Props) {
    const { t, i18n } = useTranslation()
    const [confirmClear, setConfirmClear] = useState(false)
    const { history, filters } = prayer

    const formatDate = (iso: string) => formatDateTime(iso, i18n.language, "short")

    const clear = () => {
        if (!confirmClear) {
            setConfirmClear(true)
            setTimeout(() => setConfirmClear(false), 3000)
            return
        }
        prayer.clearHistory()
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
            <p className="-mt-1 text-xs text-muted-foreground">{t("history_hint", { count: PRAYER_TIMES_HISTORY_LIMIT })}</p>

            {history.length === 0 ? (
                <div className="flex flex-col items-center gap-1 rounded-md border border-dashed p-6 text-center">
                    <p className="text-sm font-medium">{t("history_empty")}</p>
                    <p className="text-xs text-muted-foreground">{t("history_empty_hint")}</p>
                </div>
            ) : (
                <ul className="flex flex-col gap-2">
                    {history.map(item => {
                        const isActive = item.country === filters.country && item.city === filters.city && item.method === filters.method
                        const method = t(`method_${item.method}`, {
                            defaultValue: PRAYER_METHODS[item.method]?.name ?? "",
                            nsSeparator: false,
                            keySeparator: false,
                        })
                        return (
                            <li
                                key={item.id}
                                className={cn(
                                    "group relative rounded-md border transition-colors hover:border-highlight",
                                    isActive && "border-highlight bg-highlight/5",
                                )}
                            >
                                <button
                                    type="button"
                                    onClick={() => prayer.applyFilters({ country: item.country, city: item.city, method: item.method })}
                                    title={t("history_apply")}
                                    aria-current={isActive ? "true" : undefined}
                                    className="flex w-full flex-col gap-0.5 rounded-md p-2 pe-8 text-start focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <span className="flex items-center gap-1.5 text-sm font-semibold">
                                        <RiMapPin2Line aria-hidden className="shrink-0 opacity-60" />
                                        <span className="truncate">{t(item.city, { defaultValue: item.city, nsSeparator: false, keySeparator: false })}</span>
                                    </span>
                                    <span className="truncate text-xs text-muted-foreground">{countryName(item.country, i18n.language)}</span>
                                    <span className="truncate text-xs text-muted-foreground">{method}</span>
                                    <span className="text-[11px] text-muted-foreground/80">{formatDate(item.created)}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => prayer.removeFromHistory(item.id)}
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
