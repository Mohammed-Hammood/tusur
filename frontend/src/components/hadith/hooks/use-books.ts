"use client"
import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { fetchBooks, HadithUrls } from "../api/hadith-api"
import { HADITH_DEFAULT_BOOK } from "../constants"
import { useHadithStore } from "../store"

/** Every book with its chapters. It only changes with a deploy. */
export const useBooks = () =>
    useQuery({ queryKey: [HadithUrls.books()], queryFn: fetchBooks, staleTime: Infinity })

/** A saved book that is no longer in the data (renamed or removed in a later deploy) falls back to the default one. */
export function useKnownBook(): void {
    const { data: books } = useBooks()
    const bookKey = useHadithStore((state) => state.bookKey)
    const loaded = useHadithStore((state) => state.loaded)
    const setBook = useHadithStore((state) => state.setBook)

    useEffect(() => {
        if (!loaded || !books?.length || books.some((book) => book.key === bookKey)) return
        setBook(books.some((book) => book.key === HADITH_DEFAULT_BOOK) ? HADITH_DEFAULT_BOOK : books[0].key)
    }, [loaded, books, bookKey, setBook])
}
