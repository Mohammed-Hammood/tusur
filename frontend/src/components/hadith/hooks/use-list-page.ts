"use client"
import { hadithFiltersKey } from "../lib/url-filters"
import { useHadithStore, useHadithViewStore } from "../store"

/**
 * The applied filters, the page size and the page of the list shown for them (counting from 0). The page is kept with the filters
 * it was chosen for, so any other filters (a search, a chip, another book...) start on the first page.
 */
export function useListPage() {
    const bookKey = useHadithStore((state) => state.bookKey)
    const tradition = useHadithStore((state) => state.traditionFilter)
    const allBooks = useHadithViewStore((state) => state.allBooks)
    const level = useHadithStore((state) => state.level)
    const pageSize = useHadithStore((state) => state.pageSize)
    const query = useHadithViewStore((state) => state.query)
    const sectionId = useHadithViewStore((state) => state.sectionId)
    const order = useHadithViewStore((state) => state.order)
    const translated = useHadithViewStore((state) => state.translated)
    const narrator = useHadithViewStore((state) => state.narrator)
    const page = useHadithViewStore((state) => state.page)
    const setPage = useHadithViewStore((state) => state.setPage)

    const key = hadithFiltersKey({ book: bookKey, all: allBooks, tradition, section: sectionId, q: query, level, translated, narrator, order }, pageSize)
    return {
        filters: { book: bookKey, allBooks, tradition, section: sectionId, q: query, level, translated, narrator, order, limit: pageSize },
        page: page.key === key ? page.index : 0,
        setPage: (index: number) => setPage({ key, index }),
    }
}
