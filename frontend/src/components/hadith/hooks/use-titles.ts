"use client"
import { useTranslation } from "react-i18next"

/** A book title in the reader's language (hadith-books.json), or the English title of the data. */
export function useBookTitle() {
    const { t } = useTranslation("hadith-books")
    return (book: { key: string; title: string }) => t(book.key, { defaultValue: book.title })
}

/** A chapter title in the reader's language (hadith-chapters.json), or the English title of the data. Empty for an untitled part. */
export function useSectionTitle() {
    const { t } = useTranslation("hadith-chapters")
    return (bookKey: string, section: { id: string; title: string }) =>
        section.title ? t(`${bookKey}.${section.id}`, { defaultValue: section.title }) : ""
}
