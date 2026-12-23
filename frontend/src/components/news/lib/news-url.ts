import { ALL_SOURCES, DEFAULT_NEWS_SORT, MAX_SEARCH_LENGTH, NEWS_SORTS } from "../constants"
import type { NewsLanguageT, NewsSortT, NewsUrlStateT } from "../types"
import { isNewsLanguage } from "./saved-data"

/** What the address bar shows: only the values that are not the defaults. */
export type NewsUrlValuesT = {
    /** null: the news follows the site language, so the address does not name one. */
    language: NewsLanguageT | null
    source: string
    search: string
    sort: NewsSortT
    page: number
}

const MAX_PAGE = 1_000

/** The view of a shared link (/news?lang=ar&source=aitnews&q=...&sort=oldest&page=2). Unknown values are dropped. */
export function parseNewsSearch(search: string): NewsUrlStateT {
    const params = new URLSearchParams(search)
    const state: NewsUrlStateT = {}
    const language = params.get("lang")
    if (isNewsLanguage(language)) state.language = language
    // a source of another language is dropped by the page (it does not exist there)
    const source = params.get("source")
    if (source && /^[a-z0-9-]{1,40}$/.test(source)) state.source = source
    const query = params.get("q")
    if (query) state.search = query.slice(0, MAX_SEARCH_LENGTH)
    const sort = params.get("sort")
    if (NEWS_SORTS.includes(sort as NewsSortT)) state.sort = sort as NewsSortT
    const page = Number(params.get("page"))
    if (Number.isInteger(page) && page > 1 && page <= MAX_PAGE) state.page = page
    return state
}

/** The query string of a view (with the leading `?`, or "" when everything is the default). */
export function newsSearchOf({ language, source, search, sort, page }: NewsUrlValuesT): string {
    const params = new URLSearchParams()
    if (language) params.set("lang", language)
    if (source !== ALL_SOURCES) params.set("source", source)
    if (search.trim()) params.set("q", search.trim())
    if (sort !== DEFAULT_NEWS_SORT) params.set("sort", sort)
    if (page > 1) params.set("page", String(page))
    const query = params.toString()
    return query ? `?${query}` : ""
}
