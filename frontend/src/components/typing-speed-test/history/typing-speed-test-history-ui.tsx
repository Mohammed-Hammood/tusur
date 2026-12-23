"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiDeleteBinLine, RiHistoryLine, RiTrophyLine } from "react-icons/ri"
import { type TypingSpeedTestT } from "../hooks"
import { Badge, Button, ScrollArea } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { bestWpm, comparableResults } from "../lib"
import { SpeedChart } from "../speed-chart"
import { formatDateTime, formatDayMonth } from "@/shared/lib/datetime"

/** Tests shown in the progress chart. */
const TREND_LIMIT = 20

type Props = { test: TypingSpeedTestT }

/** Finished tests, saved on this device. */
export function TypingSpeedTestHistory({ test }: Props) {
    const { t, i18n } = useTranslation()
    const [confirmClear, setConfirmClear] = useState(false)

    const { language, level } = test.settings
    // progress of the language and the level chosen in the settings, oldest first
    const comparable = comparableResults(test.history, language, level)
    const trend = comparable.slice(0, TREND_LIMIT).reverse()
    const best = bestWpm(comparable)
    /** Ids of the best result of every language and level (the trophy in the list). */
    const bestIds = new Set<string>()
    for (const item of test.history) {
        const group = comparableResults(test.history, item.language, item.level)
        const top = bestWpm(group)
        const first = group.find((other) => other.wpm === top)
        if (first) bestIds.add(first.id)
    }
    // the chart is left to right: the direction marks of Arabic / Persian dates would turn "21/11" into "2111/"
    const formatDay = (iso: string) => formatDayMonth(iso, i18n.language)

    const formatDate = (iso: string) => formatDateTime(iso, i18n.language, "short")

    const clear = () => {
        if (!confirmClear) {
            setConfirmClear(true)
            setTimeout(() => setConfirmClear(false), 3000)
            return
        }
        test.clearHistory()
        setConfirmClear(false)
    }

    return (
        <CollapsibleSideCard title={<span className="flex items-center gap-2"><RiHistoryLine aria-hidden /> {t("history_title")}: {test.history.length}</span>} label={t("history_title")}>
            <div className="flex items-center justify-end gap-2">
                <Button
                    type="button"
                    size="sm"
                    variant={confirmClear ? "destructive" : "ghost"}
                    className="h-8 gap-1.5 px-2"
                    disabled={test.history.length === 0}
                    onClick={clear}
                >
                    <RiDeleteBinLine aria-hidden /> {t(confirmClear ? "history_clear_confirm" : "history_clear")}
                </Button>
            </div>

            <section className="flex flex-col gap-2 rounded-md border border-solid border-border p-2.5" aria-label={t("trend_title")}>
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-col">
                        <h3 className="text-sm font-semibold">{t("trend_title")}</h3>
                        <p className="text-xs text-muted-foreground">
                            {t("trend_caption", { language: t(`language_${language}`), level: t(`level_${level}`) })}
                        </p>
                    </div>
                    {best !== null && (
                        <span className="flex shrink-0 items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300" dir="ltr">
                            <RiTrophyLine aria-hidden /> {t("best_badge", { wpm: best })}
                        </span>
                    )}
                </div>
                {trend.length >= 2 ? (
                    <SpeedChart
                        height={120}
                        label={t("trend_title")}
                        pointHeader={t("trend_date")}
                        unit={t("wpm")}
                        points={trend.map((item) => ({ label: formatDay(item.created), value: item.wpm, highlight: item.wpm === best }))}
                    />
                ) : (
                    <p className="text-xs text-muted-foreground">{t("trend_empty")}</p>
                )}
            </section>

            {test.history.length === 0 ? (
                <div className="flex flex-col items-center gap-1 rounded-md border border-dashed p-6 text-center">
                    <p className="text-sm font-medium">{t("history_empty")}</p>
                    <p className="text-xs text-muted-foreground">{t("history_empty_hint")}</p>
                </div>
            ) : (
                // Radix ScrollArea is left to right unless told otherwise: dates and rows were mixed up in Arabic / Persian
                <ScrollArea dir={i18n.dir(i18n.language)} className="max-h-[60vh] min-[901px]:max-h-[calc(100vh-40rem)] min-[901px]:min-h-40">
                    <ul className="flex flex-col gap-2 pe-3">
                        {test.history.map(item => (
                            <li key={item.id} className="flex flex-col gap-1 rounded-md border p-2">
                                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                                    <bdi>{formatDate(item.created)}</bdi>
                                    <button
                                        type="button"
                                        onClick={() => test.removeHistoryItem(item.id)}
                                        className="opacity-60 hover:opacity-100 focus-visible:opacity-100"
                                        title={t("history_remove")}
                                        aria-label={t("history_remove")}
                                    >
                                        <RiCloseLine aria-hidden />
                                    </button>
                                </div>
                                <div className="flex items-baseline justify-between gap-2">
                                    <span className="flex items-center gap-1.5 text-lg font-semibold" dir="ltr">
                                        {item.wpm} {t("wpm")}
                                        {bestIds.has(item.id) && <RiTrophyLine className="text-amber-500" aria-label={t("best_result")} />}
                                    </span>
                                    <span className="text-sm text-muted-foreground" dir="ltr">{item.accuracy}%</span>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                    <Badge variant="outline" className="px-1.5 py-0 text-[10px]">{item.words ? t("words_option", { words: item.words }) : t("minutes_option", { minutes: item.minutes })}</Badge>
                                    <Badge variant="outline" className="px-1.5 py-0 text-[10px]">{t(`language_${item.language}`)}</Badge>
                                    <Badge variant="outline" className="px-1.5 py-0 text-[10px]">{t(`level_${item.level}`)}</Badge>
                                    <Badge variant="outline" className="px-1.5 py-0 text-[10px]">{t(`text_type_${item.textType}`)}</Badge>
                                    <Badge variant="outline" className="px-1.5 py-0 text-[10px]">{t("errors_count", { errors: item.incorrect })}</Badge>
                                    {item.practice && <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">{t("practice_badge")}</Badge>}
                                </div>
                            </li>
                        ))}
                    </ul>
                </ScrollArea>
            )}
        </CollapsibleSideCard>
    )
}
