import { createPersistedStore, loadSavedData } from "@/shared/lib/persisted-store"

/** What is saved on this device (under `wot:quote-likes`). */
type QuoteLikesStorageT = {
    /** Ids of the quotes liked while not signed in (signed in, the API keeps the likes). */
    likedQuotes: number[]
}

type QuoteLikesStore = QuoteLikesStorageT & {
    /** Reads the saved likes (after the page has mounted: the server render has none). */
    load: () => void
    setLiked: (quoteId: number, like: boolean) => void
}

export function repairQuoteLikes(saved: unknown): QuoteLikesStorageT {
    const liked = (saved as Partial<Record<"likedQuotes", unknown>> | null)?.likedQuotes
    const ids = Array.isArray(liked) ? liked.filter((id): id is number => Number.isInteger(id) && id > 0) : []
    return { likedQuotes: [...new Set(ids)] }
}

/** Likes of a visitor not signed in, shared by the quotes page and the random quote. */
export const useQuoteLikesStore = createPersistedStore<QuoteLikesStore, QuoteLikesStorageT>(
    (set, get, api) => ({
        likedQuotes: [],
        load: () => void loadSavedData(api),
        setLiked: (quoteId, like) => {
            const others = get().likedQuotes.filter(id => id !== quoteId)
            set({ likedQuotes: like ? [...others, quoteId] : others })
        },
    }),
    {
        name: "quote-likes",
        version: 1,
        save: ({ likedQuotes }) => ({ likedQuotes }),
        repair: repairQuoteLikes,
    },
)
