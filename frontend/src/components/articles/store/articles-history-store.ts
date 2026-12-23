import { createPersistedStore, loadSavedData } from "@/shared/lib/persisted-store"
import { ARTICLES_HISTORY_LIMIT } from "../constants/history"
import type { ArticleHistoryItemT } from "../types"

/** What is saved on this device (under `wot:articles-history`), newest first. */
type ArticlesHistoryStorageT = { items: ArticleHistoryItemT[] }

type ArticlesHistoryStore = ArticlesHistoryStorageT & {
    /** false until the list is read on the client (the server render shows none). */
    loaded: boolean
    load: () => void
    /** Puts an article at the top of the list (once) and keeps the newest ARTICLES_HISTORY_LIMIT. */
    add: (item: Omit<ArticleHistoryItemT, "opened">) => void
    remove: (id: number) => void
    clear: () => void
}

const LOCALES: readonly string[] = ["en", "ru", "ar", "fa", "es"] satisfies LocaleT[]

const isText = (value: unknown): value is string => typeof value === "string" && value.length > 0

function isHistoryItem(value: unknown): value is ArticleHistoryItemT {
    const item = value as Partial<ArticleHistoryItemT> | null
    return !!item && Number.isInteger(item.id) && isText(item.title) && isText(item.path) && isText(item.opened)
        && (item.image === undefined || typeof item.image === "string")
        && (item.language === undefined || LOCALES.includes(item.language))
}

export function repairArticlesHistory(saved: unknown): ArticlesHistoryStorageT {
    const items = (saved as Partial<Record<"items", unknown>> | null)?.items
    return { items: Array.isArray(items) ? items.filter(isHistoryItem).slice(0, ARTICLES_HISTORY_LIMIT) : [] }
}

/** The articles opened on this device ("Recently read" card of the article page). */
export const useArticlesHistoryStore = createPersistedStore<ArticlesHistoryStore, ArticlesHistoryStorageT>(
    (set, get, api) => ({
        items: [],
        loaded: false,
        load: () => void loadSavedData(api).then(() => set({ loaded: true })),
        add: (item) => void loadSavedData(api).then(() => set({
            items: [{ ...item, opened: new Date().toISOString() }, ...get().items.filter(saved => saved.id !== item.id)]
                .slice(0, ARTICLES_HISTORY_LIMIT),
            loaded: true,
        })),
        remove: (id) => set({ items: get().items.filter(item => item.id !== id) }),
        clear: () => set({ items: [] }),
    }),
    {
        name: "articles-history",
        version: 1,
        save: ({ items }) => ({ items }),
        repair: repairArticlesHistory,
    },
)
