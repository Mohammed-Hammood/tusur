import { create } from "zustand"
import { Visitor } from "@/shared/lib/visitor"
import type { ArticleHistoryItemT } from "@/shared/types"

type ArticlesHistoryStore = {
    items: ArticleHistoryItemT[]
    /** false until the list is read on the client (the server render shows none). */
    loaded: boolean
    load: () => void
    add: (item: Omit<ArticleHistoryItemT, "opened">) => void
    remove: (id: number) => void
    clear: () => void
}

/** The articles opened on this device ("Recently read" card of the article page), saved through `Visitor`. */
export const useArticlesHistoryStore = create<ArticlesHistoryStore>((set) => ({
    items: [],
    loaded: false,
    load: () => set({ items: new Visitor().getArticlesHistory(), loaded: true }),
    add: (item) => set({ items: new Visitor().addArticleHistory(item), loaded: true }),
    remove: (id) => set({ items: new Visitor().removeArticleHistory(id) }),
    clear: () => set({ items: new Visitor().clearArticlesHistory() }),
}))
