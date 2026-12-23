"use client"
import { useNewsStore } from "../store"
import type { NewsLanguageT, NewsPageSizeT, NewsSortT } from "../types"

export type NewsFiltersT = {
    language: NewsLanguageT
    search: string
    source: string
    sort: NewsSortT
    pageSize: NewsPageSizeT
    /** No news language was picked: the news follows the site language. */
    followsSite: boolean
    /** null: follow the site language again. */
    setLanguage: (language: NewsLanguageT | null) => void
    setSearch: (search: string) => void
    setSource: (source: string) => void
    setSort: (sort: NewsSortT) => void
    setPageSize: (pageSize: NewsPageSizeT) => void
    reset: () => void
}

/** The news language follows the site language until the visitor picks another one. */
export function useNewsFilters(siteLanguage: NewsLanguageT): NewsFiltersT {
    const saved = useNewsStore((state) => state.language)
    const search = useNewsStore((state) => state.search)
    const source = useNewsStore((state) => state.source)
    const sort = useNewsStore((state) => state.sort)
    const pageSize = useNewsStore((state) => state.pageSize)
    const setLanguage = useNewsStore((state) => state.setLanguage)
    const setSearch = useNewsStore((state) => state.setSearch)
    const setSource = useNewsStore((state) => state.setSource)
    const setSort = useNewsStore((state) => state.setSort)
    const setPageSize = useNewsStore((state) => state.setPageSize)
    const reset = useNewsStore((state) => state.resetFilters)

    const language = saved ?? siteLanguage
    const followsSite = saved === null || saved === siteLanguage

    return { language, search, source, sort, pageSize, followsSite, setLanguage, setSearch, setSource, setSort, setPageSize, reset }
}
