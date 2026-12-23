import { SENTENCE_TRANSLATIONS_LIMIT } from "@/shared/constants/languages-reader"
import { createPersistedStore, loadSavedData } from "@/shared/lib/persisted-store"

/** A sentence translation saved on the device (key: translator|from|to|text). */
type SentenceTranslationT = { key: string; text: string }

/** What is saved on this device (under `wot:sentence-translations`): newest first, at most SENTENCE_TRANSLATIONS_LIMIT. */
type SentenceTranslationsStorageT = { items: SentenceTranslationT[] }

type SentenceTranslationsStore = SentenceTranslationsStorageT & {
    /** A translation saved earlier on this device (undefined when there is none, and on the server). */
    find: (key: string) => string | undefined
    /** Saves a translation at the top; the oldest ones are dropped after SENTENCE_TRANSLATIONS_LIMIT. */
    add: (key: string, text: string) => void
}

const isItem = (value: unknown): value is SentenceTranslationT =>
    !!value && typeof (value as SentenceTranslationT).key === "string" && typeof (value as SentenceTranslationT).text === "string"

/** Translations of the lesson sentences, kept across reloads (the translator asks for each sentence only once). */
export const useSentenceTranslationsStore = createPersistedStore<SentenceTranslationsStore, SentenceTranslationsStorageT>(
    (set, get, api) => ({
        items: [],
        find: (key) => {
            if (typeof window === "undefined") return undefined
            // localStorage is read at once: the saved data is there right after this call
            void loadSavedData(api)
            return get().items.find((item) => item.key === key)?.text
        },
        add: (key, text) => void loadSavedData(api).then(() => set({
            items: [{ key, text }, ...get().items.filter((item) => item.key !== key)].slice(0, SENTENCE_TRANSLATIONS_LIMIT),
        })),
    }),
    {
        name: "sentence-translations",
        version: 1,
        // a lesson translates many sentences in a row
        saveDelay: 1000,
        save: ({ items }) => ({ items }),
        repair: (saved) => {
            const items = (saved as Partial<Record<"items", unknown>> | null)?.items
            return { items: Array.isArray(items) ? items.filter(isItem).slice(0, SENTENCE_TRANSLATIONS_LIMIT) : [] }
        },
    },
)
