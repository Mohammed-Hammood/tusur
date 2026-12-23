import i18nConfig from "@/shared/i18n/i18n-config"
import type { NewsLanguageT, NewsPageSizeT, NewsSortT } from "../types"

export const NEWS_LANGUAGES: readonly NewsLanguageT[] = i18nConfig.locales
export const NEWS_SORTS: readonly NewsSortT[] = ["newest", "oldest"]
export const DEFAULT_NEWS_SORT: NewsSortT = "newest"
export const ALL_SOURCES = "all"

export const NEWS_PAGE_SIZES: readonly NewsPageSizeT[] = [12, 24, 48]
export const DEFAULT_NEWS_PAGE_SIZE: NewsPageSizeT = 12

export const NEWS_API_URL = "/api/news"
export const NEWS_QUERY_KEY = "news"

export const MAX_READ_IDS = 500
export const MAX_RECENT = 8
export const MAX_SEARCH_LENGTH = 100

export const FEED_TIMEOUT_MS = 8_000
/** The feeds are read again at most every 15 minutes. */
export const FEED_REVALIDATE_SECONDS = 900
/** The layout waits this long for the news before it sends the page without them (the browser then asks for them). */
export const PREFETCH_TIMEOUT_MS = 3_000
export const MAX_PER_FEED = 20
export const MAX_ARTICLES = 60
export const SUMMARY_LENGTH = 220
