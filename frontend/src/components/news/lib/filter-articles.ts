import { ALL_SOURCES } from "../constants"
import type { NewsArticleT, NewsSortT } from "../types"

export type NewsFilterValuesT = { search: string; source: string; sort: NewsSortT }

/** Lower case, no accents, and one form for the Arabic and Persian letters that look alike. */
export function normalizeSearch(value: string): string {
    return value
        .toLocaleLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u200c\u0640]/g, "")
        .replace(/[أإآ]/g, "ا")
        .replace(/ي/g, "ی")
        .replace(/ك/g, "ک")
        .replace(/ё/g, "е")
}

/** The articles of the chosen source that match the search, in the chosen order. */
export function filterArticles(articles: readonly NewsArticleT[], { search, source, sort }: NewsFilterValuesT): NewsArticleT[] {
    const query = normalizeSearch(search.trim())
    const direction = sort === "newest" ? -1 : 1
    return articles
        .filter((article) => source === ALL_SOURCES || article.sourceId === source)
        .filter((article) => !query || normalizeSearch(`${article.title} ${article.summary} ${article.source}`).includes(query))
        .sort((a, b) => direction * (Date.parse(a.publishedAt || "0") - Date.parse(b.publishedAt || "0")))
}
