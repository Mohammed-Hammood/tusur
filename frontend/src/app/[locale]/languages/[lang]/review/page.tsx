"use client"
import { useEffect, useMemo } from "react"
import { useParams } from "next/navigation"
import { useTranslation } from "react-i18next"
import { Flashcards, SavedWords } from "@/components/languages"
import { isDue } from "@/components/languages/lib"
import { useReaderStore } from "@/components/languages/store"
import { LanguageLabel, type ContentLanguageT } from "@/components/shared/language-select"
import { PathBar } from "@/components/shared/path-bar"
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"
import { REVIEW_INTERVALS_DAYS } from "@/shared/constants"

/** Flashcards of the saved words of one learned language. */
export default function LanguageReviewPage() {
    const { t } = useTranslation("languages")
    const { lang } = useParams<{ lang: ContentLanguageT }>()
    const words = useReaderStore((state) => state.words)
    const loadReader = useReaderStore((state) => state.load)
    // the saved words are on the device: read them on the client
    useEffect(() => loadReader(), [loadReader])

    const stats = useMemo(() => {
        const list = words.filter((word) => word.lang === lang)
        return {
            total: list.length,
            due: list.filter((word) => isDue(word.due)).length,
            learned: list.filter((word) => word.box >= REVIEW_INTERVALS_DAYS.length).length,
        }
    }, [words, lang])

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: t("review_title"), path: "" }]} />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-2">
                        <h1 className="text-2xl font-bold tracking-tight">{t("review_title")}</h1>
                        <LanguageLabel language={lang} className="text-sm text-muted-foreground" />
                        <dl className="grid grid-cols-3 gap-2 text-center">
                            {[["review_stat_total", stats.total], ["review_stat_due", stats.due], ["review_stat_learned", stats.learned]].map(([key, value]) => (
                                <div key={key} className="rounded-md bg-muted p-2">
                                    <dd className="text-xl font-bold tabular-nums">{value}</dd>
                                    <dt className="text-xs text-muted-foreground">{t(String(key))}</dt>
                                </div>
                            ))}
                        </dl>
                        <p className="text-xs text-muted-foreground">{t("review_keys_hint")}</p>
                    </SideCard>
                    <SavedWords lang={lang} />
                </SideColumn>

                <section className="w-full min-w-0">
                    <Flashcards lang={lang} />
                </section>
            </SideLayout>
        </main>
    )
}
