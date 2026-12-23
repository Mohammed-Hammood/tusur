"use client"
import { useMemo, useState } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiDeleteBinLine, RiHistoryLine } from "react-icons/ri"
import { isContentLanguage } from "@/components/shared/language-select"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { Button } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib"
import { AppRoutes } from "@/shared/routes"
import { textDirection } from "../lib"
import { useReaderStore } from "../store"
import { formatDateTime } from "@/shared/lib/datetime"

const CONFIRM_MS = 3000

/**
 * Lessons of the learned language `lang` opened on this device (newest first): open one again, remove it or clear
 * the list (only the lessons of that language).
 */
export function LessonsHistory({ lang, currentLessonId }: { lang: string; currentLessonId?: number }) {
    const { t, i18n } = useTranslation("languages")
    const saved = useReaderStore((state) => state.history)
    // only the selected language; lessons of languages the app no longer teaches stay saved but cannot be opened
    const history = useMemo(() => saved.filter((item) => item.lang === lang && isContentLanguage(item.lang)), [saved, lang])
    const removeFromHistory = useReaderStore((state) => state.removeFromHistory)
    const clearHistory = useReaderStore((state) => state.clearHistory)
    const [confirmClear, setConfirmClear] = useState(false)

    const formatDate = (iso: string) => formatDateTime(iso, i18n.language, "short")

    // two clicks: "Clear" then "Sure?"
    const clear = () => {
        if (!confirmClear) {
            setConfirmClear(true)
            setTimeout(() => setConfirmClear(false), CONFIRM_MS)
            return
        }
        clearHistory(lang)
        setConfirmClear(false)
    }

    return (
        <CollapsibleSideCard
            title={<span className="flex items-center gap-2"><RiHistoryLine aria-hidden /> {t("history_title")}: {history.length}</span>}
            label={t("history_title")}
        >
            <div className="flex items-center justify-end">
                <Button type="button" size="sm" variant={confirmClear ? "destructive" : "ghost"} className="h-8 gap-1.5 px-2" disabled={history.length === 0} onClick={clear}>
                    <RiDeleteBinLine aria-hidden /> {t(confirmClear ? "history_clear_confirm" : "history_clear")}
                </Button>
            </div>

            {history.length === 0 ? (
                <div className="flex flex-col items-center gap-1 rounded-md border border-dashed p-6 text-center">
                    <p className="text-sm font-medium">{t("history_empty")}</p>
                    <p className="text-xs text-muted-foreground">{t("history_empty_hint")}</p>
                </div>
            ) : (
                <ul className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto pe-1">
                    {history.map((item) => (
                        <li
                            key={`${item.lang}-${item.id}`}
                            className={cn("group flex items-center gap-2 rounded-md border p-2", item.id === currentLessonId && "border-primary/50 bg-primary/5")}
                        >
                            {item.imageUrl && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={item.imageUrl} alt="" className="size-10 shrink-0 rounded object-cover" />
                            )}
                            <Link href={AppRoutes.language_lesson({ lang: item.lang, lesson_id: item.id })} className="min-w-0 flex-1 hover:underline">
                                <span lang={item.lang} className="block truncate text-sm font-medium" dir={textDirection(item.lang)}>{item.title}</span>
                                <span className="block truncate text-xs text-muted-foreground" dir="auto">{item.courseTitle}</span>
                                <span className="block text-[11px] text-muted-foreground">{formatDate(item.opened)}</span>
                            </Link>
                            <Button type="button" variant="ghost" size="icon" className="size-7 shrink-0"
                                onClick={() => removeFromHistory(item.id, item.lang)} title={t("history_remove")} aria-label={t("history_remove")}>
                                <RiCloseLine aria-hidden />
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
        </CollapsibleSideCard>
    )
}
