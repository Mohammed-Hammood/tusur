"use client"
import { useQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { RiArrowRightLine, RiTranslate2 } from "react-icons/ri"
import { useAuth } from "@/components/shared/hooks"
import { Button } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { cn } from "@/shared/lib"
import { fetchFreshBooks } from "../api/hadith-api"
import { FRESH_BOOKS_KEY, TRANSLATION_NAME } from "../constants"
import { useBookTitle, useNextUntranslated } from "../hooks"
import { useHadithStore } from "../store"
import type { TranslationLanguageT } from "../types"

const LANGUAGES: TranslationLanguageT[] = ["fa", "es", "ru"]

const percent = (done: number, total: number) => (total ? Math.floor((done / total) * 100) : 0)

/**
 * Admins only: how many hadith of every book have each translation, and a button to the next hadith of the chosen book
 * still without the translation of the settings (Settings › Translation: Persian, Spanish or Russian).
 */
export function HadithTranslationProgressCard() {
    const { isAdmin } = useAuth()
    if (!isAdmin) return null
    return <ProgressCard />
}

function ProgressCard() {
    const { t } = useTranslation("hadith")
    const bookTitle = useBookTitle()
    const bookKey = useHadithStore((state) => state.bookKey)
    const { data: books = [], isLoading } = useQuery({ queryKey: FRESH_BOOKS_KEY, queryFn: fetchFreshBooks })
    const next = useNextUntranslated()
    const book = books.find((item) => item.key === bookKey)
    const totals = LANGUAGES.map((language) => books.reduce((sum, item) => sum + (item.translated[language] ?? 0), 0))
    const all = books.reduce((sum, item) => sum + item.count, 0)

    return (
        <CollapsibleSideCard title={<span className="flex items-center gap-2"><RiTranslate2 aria-hidden /> {t("progress_title")}</span>} label={t("progress_title")}>
            {isLoading ? (
                <p className="text-sm text-muted-foreground">{t("loading")}</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="text-muted-foreground">
                                <th scope="col" className="py-1 text-start font-medium">{t("book_label")}</th>
                                {LANGUAGES.map((language) => (
                                    <th key={language} scope="col" className={cn("px-1 py-1 text-end font-medium", language === next.language && "text-highlight")}>
                                        {TRANSLATION_NAME[language]}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {books.map((item) => (
                                <tr key={item.key} className={cn("border-t border-border", item.key === bookKey && "font-semibold")}>
                                    <th scope="row" className="py-1 pe-2 text-start font-[inherit]">{bookTitle(item)}</th>
                                    {LANGUAGES.map((language) => {
                                        const done = item.translated[language] ?? 0
                                        return (
                                            <td key={language} className={cn("px-1 py-1 text-end tabular-nums", done === item.count ? "text-grade-sahih" : done === 0 && "text-muted-foreground")} title={`${done}/${item.count}`}>
                                                {percent(done, item.count)}%
                                            </td>
                                        )
                                    })}
                                </tr>
                            ))}
                            <tr className="border-t-2 border-border font-semibold">
                                <th scope="row" className="py-1 text-start">{t("progress_total")}</th>
                                {totals.map((done, index) => (
                                    <td key={LANGUAGES[index]} className="px-1 py-1 text-end tabular-nums" title={`${done}/${all}`}>{done}</td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                </div>
            )}

            {next.language ? (
                <div className="flex flex-col gap-1.5">
                    <Button type="button" variant="secondary" className="h-auto gap-2 whitespace-normal py-2 text-start" disabled={!book || next.status === "finding"} onClick={() => void next.open(bookKey)}>
                        <span className="flex-1">{t("progress_next", { language: TRANSLATION_NAME[next.language], book: book ? bookTitle(book) : "" })}</span>
                        <RiArrowRightLine className="size-4 shrink-0 rtl:-scale-x-100" aria-hidden />
                    </Button>
                    <p role="status" className="text-xs text-muted-foreground">
                        {next.status === "done" && t("progress_all_done", { language: TRANSLATION_NAME[next.language] })}
                        {next.status === "error" && t("error_load")}
                    </p>
                </div>
            ) : (
                <p className="text-xs text-muted-foreground">{t("progress_choose_language")}</p>
            )}
        </CollapsibleSideCard>
    )
}
