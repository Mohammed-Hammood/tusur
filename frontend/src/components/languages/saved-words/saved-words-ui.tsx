"use client"
import { useMemo, useState } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiBookmarkLine, RiCloseLine, RiDeleteBinLine, RiSearchLine, RiStackLine } from "react-icons/ri"
import { AppRoutes } from "@/shared/routes"
import { isDue, textDirection } from "../lib"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { Button, Input } from "@/components/shared/shadcn-ui"
import { useReaderStore } from "../store"

const CONFIRM_MS = 3000
/** a search box is shown only when the list gets long */
const SEARCH_FROM = 8

/** "My words": the words saved from the lessons of one learned language (saved on this device). */
export function SavedWords({ lang }: { lang: string }) {
    const { t, i18n } = useTranslation("languages")
    const all = useReaderStore((state) => state.words)
    const removeWord = useReaderStore((state) => state.removeWord)
    const clearWords = useReaderStore((state) => state.clearWords)
    const [query, setQuery] = useState("")
    const [confirmClear, setConfirmClear] = useState(false)

    const words = useMemo(() => all.filter((word) => word.lang === lang), [all, lang])
    const shown = useMemo(() => {
        const q = query.trim().toLowerCase()
        return q ? words.filter((word) => `${word.text} ${word.translation}`.toLowerCase().includes(q)) : words
    }, [words, query])

    // two clicks: "Clear" then "Sure?"
    const clear = () => {
        if (!confirmClear) {
            setConfirmClear(true)
            setTimeout(() => setConfirmClear(false), CONFIRM_MS)
            return
        }
        clearWords(lang)
        setConfirmClear(false)
    }

    return (
        <CollapsibleSideCard
            title={<span className="flex items-center gap-2"><RiBookmarkLine aria-hidden /> {t("my_words")}: {words.length}</span>}
            label={t("my_words")}
        >
            <div className="flex items-center justify-between gap-2">
                {words.length > 0 ? (
                    <Button asChild size="sm" className="h-8 gap-1.5">
                        <Link href={AppRoutes.language_review({ lang })}>
                            <RiStackLine aria-hidden /> {t("review_link", { count: words.filter((word) => isDue(word.due)).length })}
                        </Link>
                    </Button>
                ) : <span />}
                <Button type="button" size="sm" variant={confirmClear ? "destructive" : "ghost"} className="h-8 gap-1.5 px-2" disabled={words.length === 0} onClick={clear}>
                    <RiDeleteBinLine aria-hidden /> {t(confirmClear ? "history_clear_confirm" : "history_clear")}
                </Button>
            </div>

            {words.length > SEARCH_FROM && (
                <div className="relative">
                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("my_words_search")} className="ps-8" aria-label={t("my_words_search")} />
                </div>
            )}

            {words.length === 0 ? (
                <div className="flex flex-col items-center gap-1 rounded-md border border-dashed p-6 text-center">
                    <p className="text-sm font-medium">{t("my_words_empty")}</p>
                    <p className="text-xs text-muted-foreground">{t("my_words_empty_hint")}</p>
                </div>
            ) : (
                <ul className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto pe-1">
                    {shown.map((word) => (
                        <li key={word.key} className="flex items-start gap-2 rounded-md border p-2">
                            <div className="min-w-0 flex-1">
                                <p className="flex flex-wrap items-baseline gap-x-2">
                                    <span lang={word.lang} dir={textDirection(word.lang)} className="font-semibold">{word.text}</span>
                                    <span dir={i18n.dir(i18n.language)} className="text-sm text-muted-foreground">{word.translation || t("no_translation")}</span>
                                </p>
                                <p lang={word.lang} dir={textDirection(word.lang)} className="line-clamp-2 text-xs italic text-muted-foreground" title={word.sentence}>{word.sentence}</p>
                            </div>
                            <Button type="button" variant="ghost" size="icon" className="size-7 shrink-0" onClick={() => removeWord(word.key)} title={t("word_remove")} aria-label={`${t("word_remove")}: ${word.text}`}>
                                <RiCloseLine aria-hidden />
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
        </CollapsibleSideCard>
    )
}
