import { DEFAULT_NEWS_PAGE_SIZE, DEFAULT_NEWS_SORT, MAX_READ_IDS, MAX_RECENT, NEWS_LANGUAGES, NEWS_PAGE_SIZES, NEWS_SORTS } from "../constants"
import type { NewsLanguageT, NewsPageSizeT, NewsSortT, NewsStorageT, RecentArticleT } from "../types"

export const NEWS_DEFAULTS: NewsStorageT = {
    language: null,
    sort: DEFAULT_NEWS_SORT,
    pageSize: DEFAULT_NEWS_PAGE_SIZE,
    readIds: [],
    recent: [],
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null
export const isNewsLanguage = (value: unknown): value is NewsLanguageT => NEWS_LANGUAGES.includes(value as NewsLanguageT)

function repairRecent(value: unknown): RecentArticleT | null {
    if (!isRecord(value)) return null
    const { id, title, url, source, language, at } = value
    if (typeof id !== "string" || typeof title !== "string" || typeof url !== "string") return null
    if (!/^https?:\/\//.test(url) || !isNewsLanguage(language)) return null
    return {
        id,
        title,
        url,
        source: typeof source === "string" ? source : "",
        language,
        at: typeof at === "string" && !Number.isNaN(Date.parse(at)) ? at : new Date(0).toISOString(),
    }
}

/** Turns anything read back from the device into valid data. */
export function repairNewsData(saved: unknown): NewsStorageT {
    if (!isRecord(saved)) return NEWS_DEFAULTS
    const language = isNewsLanguage(saved.language) ? saved.language : null
    const sort: NewsSortT = NEWS_SORTS.includes(saved.sort as NewsSortT) ? (saved.sort as NewsSortT) : DEFAULT_NEWS_SORT
    const pageSize = NEWS_PAGE_SIZES.includes(saved.pageSize as NewsPageSizeT) ? (saved.pageSize as NewsPageSizeT) : DEFAULT_NEWS_PAGE_SIZE
    const readIds = Array.isArray(saved.readIds)
        ? saved.readIds.filter((id): id is string => typeof id === "string").slice(0, MAX_READ_IDS)
        : []
    const recent = Array.isArray(saved.recent)
        ? saved.recent.map(repairRecent).filter((item): item is RecentArticleT => item !== null).slice(0, MAX_RECENT)
        : []
    return { language, sort, pageSize, readIds, recent }
}
