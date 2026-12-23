import { HADITH_MAX_QUERY_LENGTH, HADITH_ORDERS, LEVEL_FILTERS, TRADITION_FILTERS, TRANSLATION_LANGUAGES } from "../constants"
import type { HadithOrderT, LevelFilterT, TraditionFilterT, TranslationLanguageT } from "../types"

/**
 * The filters a link to the hadith page can carry: `/hadith?book=sahih_muslim&section=12&q=...&level=sahih&order=reverse&page=3`,
 * or for a search of every book `/hadith?scope=all&tradition=shia&q=...` (no book or chapter then).
 */
export type UrlFiltersT = {
    book?: string
    /** Every book (`scope=all`). */
    all?: boolean
    /** With `all` only: the books of this tradition. */
    tradition?: TraditionFilterT
    section?: string
    q?: string
    level?: LevelFilterT
    /** Only the hadith that have this translation. */
    translated?: TranslationLanguageT | ""
    /** Only the hadith of this narrator. */
    narrator?: string
    order?: HadithOrderT
    /** Counts from 1, as shown. */
    page?: number
}

/** The filters a page of the list belongs to: when they change, the list goes back to its first page. */
export const hadithFiltersKey = (
    { book = "", all = false, tradition = "all", section = "", q = "", level = "all", translated = "", narrator = "", order = "book" }: Omit<UrlFiltersT, "page">,
    /** Hadith in one page: another size starts on the first page too. */
    limit = 0,
): string => JSON.stringify(all ? ["*", tradition, q.trim(), level, translated, narrator, order, limit] : [book, section, q.trim(), level, translated, narrator, order, limit])

const BOOK_KEY = /^[a-z0-9_]+$/
/** As long as the backend keeps a narrator. */
const NARRATOR_MAX_LENGTH = 300
const SECTION_ID = /^[\w.-]{1,40}$/

/** The link of the list with these filters (empty ones are left out). */
export function hadithListUrl({ book, all, tradition, section, q, level, translated, narrator, order, page }: UrlFiltersT): string {
    const params = new URLSearchParams()
    if (all) {
        params.set("scope", "all")
        if (tradition && tradition !== "all") params.set("tradition", tradition)
    } else {
        if (book) params.set("book", book)
        if (section) params.set("section", section)
    }
    if (q?.trim()) params.set("q", q.trim())
    if (level && level !== "all") params.set("level", level)
    if (translated) params.set("translated", translated)
    if (narrator?.trim()) params.set("narrator", narrator.trim())
    if (order && order !== "book") params.set("order", order)
    if (page && page > 1) params.set("page", String(page))
    const search = params.toString()
    return search ? `/hadith?${search}` : "/hadith"
}

/** The filters of a link (`location.search`). Anything that is not a valid value is left out. */
export function readUrlFilters(search: string): UrlFiltersT {
    const params = new URLSearchParams(search)
    const filters: UrlFiltersT = {}
    const book = params.get("book")
    if (book && BOOK_KEY.test(book)) filters.book = book
    if (params.get("scope") === "all") {
        filters.all = true
        const tradition = params.get("tradition") as TraditionFilterT | null
        if (tradition && TRADITION_FILTERS.includes(tradition)) filters.tradition = tradition
    }
    const section = params.get("section")
    if (section && SECTION_ID.test(section)) filters.section = section
    const q = params.get("q")?.trim()
    if (q) filters.q = q.slice(0, HADITH_MAX_QUERY_LENGTH)
    const level = params.get("level") as LevelFilterT | null
    if (level && LEVEL_FILTERS.includes(level)) filters.level = level
    const translated = params.get("translated") as TranslationLanguageT | null
    if (translated && TRANSLATION_LANGUAGES.includes(translated)) filters.translated = translated
    const narrator = params.get("narrator")?.trim()
    if (narrator) filters.narrator = narrator.slice(0, NARRATOR_MAX_LENGTH)
    const order = params.get("order") as HadithOrderT | null
    if (order && HADITH_ORDERS.includes(order)) filters.order = order
    const page = Number(params.get("page"))
    if (Number.isInteger(page) && page > 1 && page <= 100000) filters.page = page
    return filters
}
