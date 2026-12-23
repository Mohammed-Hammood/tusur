import type { NewsSourceStatusT } from "@/shared/types/news"

export type { NewsFeedT, NewsSourceStatusT } from "@/shared/types/news"

/** The language of the news. It uses the same codes as the site languages. */
export type NewsLanguageT = LocaleT

export type NewsSortT = "newest" | "oldest"

export type NewsPageSizeT = 12 | 24 | 48

/** What the address bar holds (a shared link): only the values it sets. */
export type NewsUrlStateT = Partial<{
    language: NewsLanguageT
    source: string
    search: string
    sort: NewsSortT
    page: number
}>

/** Every field is always present: a missing value is an empty string. */
export type NewsArticleT = {
    id: string
    title: string
    summary: string
    url: string
    image: string
    source: string
    sourceId: string
    /** ISO date, or "" when the feed gives none. */
    publishedAt: string
    language: NewsLanguageT
}


/** The answer of GET /api/news. */
export type NewsResponseT = {
    language: NewsLanguageT
    fetchedAt: string
    articles: NewsArticleT[]
    sources: NewsSourceStatusT[]
}

export type RecentArticleT = {
    id: string
    title: string
    url: string
    source: string
    language: NewsLanguageT
    /** When it was opened (ISO date). */
    at: string
}

/** What the store saves on the device (`wot:news`). */
export type NewsStorageT = {
    /** null: follow the language of the site. */
    language: NewsLanguageT | null
    sort: NewsSortT
    pageSize: NewsPageSizeT
    readIds: string[]
    recent: RecentArticleT[]
}

