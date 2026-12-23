"use client"
import { useTranslation } from "react-i18next"
import { RiBookOpenLine } from "react-icons/ri"
import { Skeleton } from "@/components/shared/shadcn-ui"
import { useBooks, useBookTitle, useHadithCounts } from "../hooks"
import { useHadithStore, useHadithViewStore } from "../store"

/**
 * While every book is searched: the books that have matches, each with its count. Choosing one shows its results only
 * (the search, the grade and the order stay; the chapter starts at "All chapters").
 */
export function HadithBookCounts() {
    const { t } = useTranslation("hadith")
    const { data: counts, isLoading } = useHadithCounts()
    const { data: books = [] } = useBooks()
    const bookTitle = useBookTitle()
    const setBook = useHadithStore((state) => state.setBook)
    const setAllBooks = useHadithViewStore((state) => state.setAllBooks)
    const setSectionId = useHadithViewStore((state) => state.setSectionId)

    if (isLoading) return <Skeleton className="h-20 w-full rounded-lg" />
    if (!counts?.length) return null

    const open = (key: string) => {
        setBook(key)
        setSectionId("")
        setAllBooks(false)
    }

    return (
        <section aria-labelledby="hadith-book-counts" className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4 text-card-foreground">
            <h2 id="hadith-book-counts" className="flex items-center gap-2 text-sm font-semibold">
                <RiBookOpenLine className="size-4" aria-hidden />{t("results_by_book")}
            </h2>
            <ul className="flex flex-wrap gap-1.5">
                {counts.map(({ book, count }) => {
                    const title = bookTitle({ key: book, title: books.find((item) => item.key === book)?.title ?? book })
                    return (
                        <li key={book}>
                            <button
                                type="button"
                                onClick={() => open(book)}
                                title={t("results_of_book", { book: title })}
                                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-sm hover:border-highlight hover:text-highlight"
                            >
                                <span>{title}</span>
                                <span className="rounded-full bg-secondary px-1.5 text-xs tabular-nums text-secondary-foreground">{count}</span>
                            </button>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}
