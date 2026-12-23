import { createPersistedStore } from "@/shared/lib/persisted-store"
import { ALL_SOURCES, DEFAULT_NEWS_SORT, MAX_READ_IDS, MAX_RECENT } from "../constants"
import { NEWS_DEFAULTS, repairNewsData } from "../lib/saved-data"
import type { NewsArticleT, NewsLanguageT, NewsPageSizeT, NewsSortT, NewsStorageT, NewsUrlStateT } from "../types"

type NewsStore = NewsStorageT & {
    /** False until the saved data is read on the client, so the first request uses the right language. */
    ready: boolean
    /**
     * Reads the saved data (after the page has mounted: the server and the first render use the defaults).
     * The values of a shared link win over the saved ones.
     */
    load: (fromUrl?: NewsUrlStateT) => void
    /** Kept only in memory (and in the address): a new visit starts with every source, no search, page 1. */
    search: string
    source: string
    page: number
    /** null: follow the site language again. */
    setLanguage: (language: NewsLanguageT | null) => void
    setSearch: (search: string) => void
    setSource: (source: string) => void
    setSort: (sort: NewsSortT) => void
    setPageSize: (pageSize: NewsPageSizeT) => void
    setPage: (page: number) => void
    resetFilters: () => void
    markRead: (article: NewsArticleT) => void
    markAllRead: (articles: readonly NewsArticleT[]) => void
    clearRecent: () => void
}

/**
 * The news language, the order, the page size, the read articles and the recently read ones, saved on this device
 * under `wot:news` (every change is saved at once; see `createPersistedStore`).
 */
export const useNewsStore = createPersistedStore<NewsStore, NewsStorageT>(
    (set, _get, api) => ({
        ...NEWS_DEFAULTS,
        ready: false,
        search: "",
        source: ALL_SOURCES,
        page: 1,
        load: (fromUrl = {}) => {
            const apply = () => set({ ...fromUrl, ready: true })
            if (api.persist.hasHydrated()) apply()
            else void Promise.resolve(api.persist.rehydrate()).then(apply)
        },
        // every change of the list goes back to its first page; the sources are not the same in another language
        setLanguage: (language) => set({ language, source: ALL_SOURCES, page: 1 }),
        setSearch: (search) => set({ search, page: 1 }),
        setSource: (source) => set({ source, page: 1 }),
        setSort: (sort) => set({ sort, page: 1 }),
        setPageSize: (pageSize) => set({ pageSize, page: 1 }),
        setPage: (page) => set({ page }),
        resetFilters: () => set({ language: null, sort: DEFAULT_NEWS_SORT, search: "", source: ALL_SOURCES, page: 1 }),
        markRead: (article) => set(({ readIds, recent }) => ({
            readIds: [article.id, ...readIds.filter((id) => id !== article.id)].slice(0, MAX_READ_IDS),
            recent: [
                {
                    id: article.id,
                    title: article.title,
                    url: article.url,
                    source: article.source,
                    language: article.language,
                    at: new Date().toISOString(),
                },
                ...recent.filter((item) => item.id !== article.id),
            ].slice(0, MAX_RECENT),
        })),
        markAllRead: (articles) => set(({ readIds }) => ({
            readIds: [...new Set([...articles.map((article) => article.id), ...readIds])].slice(0, MAX_READ_IDS),
        })),
        clearRecent: () => set({ recent: [] }),
    }),
    {
        name: "news",
        version: 1,
        save: ({ language, sort, pageSize, readIds, recent }) => ({ language, sort, pageSize, readIds, recent }),
        repair: repairNewsData,
    },
)
