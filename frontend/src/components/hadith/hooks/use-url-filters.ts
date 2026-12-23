"use client"
import { useEffect, useRef } from "react"
import { hadithFiltersKey, hadithListUrl, readUrlFilters } from "../lib/url-filters"
import { useHadithStore, useHadithViewStore } from "../store"

/**
 * The applied filters live in the address, so a list can be shared: a link's filters are applied once the saved data
 * is read (they win over it), then every search and page writes the address again (replaceState: no new history entry).
 */
export function useUrlFilters(): void {
    const { loaded, bookKey, traditionFilter, level, pageSize, setBook, setLevel, setTraditionFilter } = useHadithStore()
    const { query, allBooks, translated, narrator, sectionId, order, page, setQuery, setAllBooks, setTranslated, setNarrator, setSectionId, setOrder, setPage } = useHadithViewStore()
    const applied = useRef(false)

    // once, after the saved data: the link's filters
    useEffect(() => {
        if (!loaded || applied.current) return
        applied.current = true
        const filters = readUrlFilters(window.location.search)
        if (filters.book) {
            setBook(filters.book)
            // the book must be in the list of the tradition filter
            setTraditionFilter("all")
        }
        if (filters.book || filters.section) setSectionId(filters.section ?? "")
        if (filters.all) {
            setAllBooks(true)
            setTraditionFilter(filters.tradition ?? "all")
        }
        if (filters.q) setQuery(filters.q)
        if (filters.level) setLevel(filters.level)
        if (filters.translated) setTranslated(filters.translated)
        if (filters.narrator) setNarrator(filters.narrator)
        if (filters.order) setOrder(filters.order)
        if (filters.page) {
            // the page of the link belongs to the filters the list has now (the link's, over the saved ones)
            const now = { ...useHadithStore.getState(), ...useHadithViewStore.getState() }
            const key = hadithFiltersKey({ book: now.bookKey, all: now.allBooks, tradition: now.traditionFilter, section: now.sectionId, q: now.query, level: now.level, translated: now.translated, narrator: now.narrator, order: now.order }, now.pageSize)
            setPage({ key, index: filters.page - 1 })
        }
    }, [loaded, setAllBooks, setBook, setLevel, setOrder, setPage, setQuery, setNarrator, setSectionId, setTraditionFilter, setTranslated])

    // then: the address follows the applied filters
    useEffect(() => {
        if (!loaded || !applied.current) return
        const filters = { book: bookKey, all: allBooks, tradition: traditionFilter, section: sectionId, q: query, level, translated, narrator, order }
        const key = hadithFiltersKey(filters, pageSize)
        const url = hadithListUrl({ ...filters, page: page.key === key ? page.index + 1 : 1 })
        const target = new URL(url, window.location.origin)
        // keep the locale prefix of the current address ("/ar/hadith")
        const path = window.location.pathname
        if (`${path}${window.location.search}` === `${path}${target.search}`) return
        window.history.replaceState(window.history.state, "", `${path}${target.search}`)
    }, [loaded, bookKey, allBooks, traditionFilter, sectionId, query, level, translated, narrator, order, page, pageSize])
}
