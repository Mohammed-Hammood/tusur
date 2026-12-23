"use client"
import { useMemo, useState } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiBookOpenLine, RiSearchLine } from "react-icons/ri"
import { PathBar } from "@/components/shared/path-bar"
import { Badge, Input, Label } from "@/components/shared/shadcn-ui"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { useBookTitle, useHadithLoad, useSectionTitle } from "../hooks"
import { searchTerms } from "../lib/highlight"
import { translationLanguage, translationProgress } from "../lib/translation"
import { TRANSLATION_NAME } from "../constants"
import { useHadithStore } from "../store"
import { hadithListUrl } from "../lib/url-filters"
import { HadithSettingsCard, HadithTitleCard } from "../side-cards"
import type { BookSummaryT } from "../types"

/** Books with more chapters than this get a box to find a chapter by its title. */
const CHAPTER_FILTER_FROM = 10

const BUTTON_LINK = "inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:border-card-foreground"

/**
 * The contents of one book: what it is, then its chapters with how many hadith each holds. A chapter opens the list
 * of its hadith; a box finds a chapter by its title (in the page's language or in English).
 */
export function HadithBookPage({ book }: { book: BookSummaryT }) {
    const { t, i18n } = useTranslation("hadith")
    const bookTitle = useBookTitle()
    const sectionTitle = useSectionTitle()
    const [filter, setFilter] = useState("")
    useHadithLoad()

    const title = bookTitle(book)
    const readerLanguage = translationLanguage(useHadithStore((state) => state.translation), i18n.language)
    const progress = translationProgress(book, readerLanguage)
    const chapters = useMemo(
        () => book.sections.map((section, index) => ({
            ...section,
            place: index + 1,
            title: sectionTitle(book.key, section) || t("section_unnamed"),
            english: section.title,
        })),
        [book, sectionTitle, t],
    )
    // the words of the box, normalized like the search (no diacritics, one form of alef...)
    const terms = searchTerms(filter)
    const shown = terms.length === 0 ? chapters : chapters.filter((chapter) => {
        const text = searchTerms(`${chapter.title} ${chapter.english}`).join(" ")
        return terms.every((term) => text.includes(term))
    })

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title, path: "" }]} />
            <SideLayout>
                <SideColumn>
                    <HadithTitleCard headingAs="h2" />
                    <HadithSettingsCard />
                </SideColumn>

                <section className="flex w-full min-w-0 flex-1 flex-col gap-4">
                    <header className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground sm:p-5">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="secondary">{t(`tradition_${book.tradition}`)}</Badge>
                            {book.titleAr && title !== book.titleAr && <span dir="rtl" lang="ar" className="font-(family-name:--hadith-font) text-lg">{book.titleAr}</span>}
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                            {book.compiler && <><dt className="text-muted-foreground">{t("field_compiler")}</dt><dd>{book.compiler}</dd></>}
                            <dt className="text-muted-foreground">{t("book_hadith")}</dt><dd className="tabular-nums">{book.count}</dd>
                            <dt className="text-muted-foreground">{t("book_chapters")}</dt><dd className="tabular-nums">{book.sections.length}</dd>
                            <dt className="text-muted-foreground">{t("book_graded")}</dt><dd className="tabular-nums">{book.gradedCount}</dd>
                            {progress && <><dt className="text-muted-foreground">{t("translation_progress", { language: TRANSLATION_NAME[readerLanguage!] })}</dt><dd><bdi dir="ltr" className="tabular-nums">{progress}</bdi></dd></>}
                            {book.scholars.length > 0 && <><dt className="text-muted-foreground">{t("book_graders")}</dt><dd>{new Intl.ListFormat(i18n.language, { type: "unit" }).format(book.scholars)}</dd></>}
                        </dl>
                        <div className="flex flex-wrap gap-2">
                            <Link href={hadithListUrl({ book: book.key })} className={BUTTON_LINK}>
                                <RiBookOpenLine className="size-4" aria-hidden />{t("book_read")}
                            </Link>
                        </div>
                    </header>

                    <section aria-labelledby="hadith-contents" className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground sm:p-5">
                        <h2 id="hadith-contents" className="text-lg font-semibold">{t("contents_title")}</h2>
                        {chapters.length > CHAPTER_FILTER_FROM && (
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="hadith-chapter-filter" className="sr-only">{t("contents_filter")}</Label>
                                <div className="relative">
                                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                                    <Input id="hadith-chapter-filter" type="search" value={filter} onChange={(event) => setFilter(event.target.value)} placeholder={t("contents_filter")} className="ps-8" />
                                </div>
                            </div>
                        )}
                        {shown.length === 0 ? (
                            <p className="text-sm text-muted-foreground">{t("contents_none")}</p>
                        ) : (
                            <ol className="flex flex-col divide-y divide-border">
                                {shown.map((chapter) => (
                                    <li key={chapter.id}>
                                        <Link
                                            href={hadithListUrl({ book: book.key, section: chapter.id })}
                                            className="flex items-baseline gap-3 py-2.5 hover:text-highlight"
                                        >
                                            <span className="w-8 shrink-0 text-sm tabular-nums text-muted-foreground">{chapter.place}</span>
                                            <span className="flex-1">{chapter.title}</span>
                                            <span className="shrink-0 text-sm tabular-nums text-muted-foreground" aria-label={t("hadith_count", { count: chapter.count })}>{chapter.count}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>
                </section>
            </SideLayout>
        </main>
    )
}
