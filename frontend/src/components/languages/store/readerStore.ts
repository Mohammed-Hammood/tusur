import { DEFAULT_READER_SETTINGS } from "@/shared/constants"
import { createPersistedStore, loadSavedData } from "@/shared/lib/persisted-store"
import type { LanguagesReaderSettingsT, LessonHistoryItemT, LessonProgressT, SavedWordT } from "@/shared/types"
import { LANGUAGES_DEFAULTS, repairLanguagesData, repairReaderSettings } from "../lib/saved-data"
import {
    withActivity, withLessonOpened, withLessonProgress, withSyncFinished, withSyncStarted, withWordReviewed,
    withWordSaved, withWordsRemoved, type SyncAnswerT, type SyncSentT,
} from "../lib/storage-ops"
import type { LanguagesStorageT } from "../types"

type ReaderStore = LanguagesStorageT & {
    /** false until the saved data is read on the client (the server render uses the defaults) */
    loaded: boolean
    load: () => void
    updateSettings: (patch: Partial<LanguagesReaderSettingsT>) => void
    resetSettings: () => void
    addToHistory: (item: Omit<LessonHistoryItemT, "opened">) => void
    removeFromHistory: (id: number, lang: string) => void
    /** Clears the history of one learned language. */
    clearHistory: (lang: string) => void
    saveWord: (word: Omit<SavedWordT, "saved" | "box" | "due">) => void
    reviewWord: (key: string, known: boolean) => void
    removeWord: (key: string) => void
    clearWords: (lang: string) => void
    saveProgress: (item: Omit<LessonProgressT, "key" | "updated">) => void
    /** seconds of audio listened (the other activity is recorded by the actions above) */
    addListening: (seconds: number) => void
    startTimer: () => void
    stopTimer: () => void
    resetTimer: () => void
    setCatalogLanguage: (lang: string) => void
    /** Prepares the sync with the account `userId` (see withSyncStarted). */
    startSync: (userId: number) => void
    /** Applies the answer of a sync (see withSyncFinished). */
    finishSync: (userId: number, answer: SyncAnswerT, sent: SyncSentT) => void
}

/**
 * Everything the languages app keeps on this device: reader settings (font size, width, font, translator, audio),
 * history, saved words, lesson progress, activity, study timer, the catalog language and the sync state.
 */
export const useReaderStore = createPersistedStore<ReaderStore, LanguagesStorageT>(
    (set, get, api) => ({
        ...LANGUAGES_DEFAULTS,
        loaded: false,

        load: () => void loadSavedData(api).then(() => set({ loaded: true })),

        updateSettings: (patch) => set({ settings: repairReaderSettings({ ...get().settings, ...patch }) }),
        resetSettings: () => set({ settings: DEFAULT_READER_SETTINGS }),

        addToHistory: (item) => set({ ...withLessonOpened(get(), item), ...withActivity(get(), { lessonId: item.id }) }),
        removeFromHistory: (id, lang) => set({ history: get().history.filter((item) => !(item.id === id && item.lang === lang)) }),
        clearHistory: (lang) => set({ history: get().history.filter((item) => item.lang !== lang) }),

        saveWord: (word) => {
            const isNew = !get().words.some((item) => item.key === word.key)
            set({ ...withWordSaved(get(), word), ...(isNew ? withActivity(get(), { words: 1 }) : {}) })
        },
        reviewWord: (key, known) => set({ ...withWordReviewed(get(), key, known), ...withActivity(get(), { reviews: 1 }) }),
        removeWord: (key) => set(withWordsRemoved(get(), (word) => word.key === key)),
        clearWords: (lang) => set(withWordsRemoved(get(), (word) => word.lang === lang)),

        saveProgress: (item) => set(withLessonProgress(get(), item)),
        addListening: (seconds) => {
            if (seconds > 0) set(withActivity(get(), { seconds }))
        },

        startTimer: () => {
            const { timer } = get()
            if (timer.startedAt === null) set({ timer: { ...timer, startedAt: Date.now() } })
        },
        stopTimer: () => {
            const { timer } = get()
            if (timer.startedAt !== null) set({ timer: { elapsed: timer.elapsed + Date.now() - timer.startedAt, startedAt: null } })
        },
        // a running timer keeps running, from 0
        resetTimer: () => set({ timer: { elapsed: 0, startedAt: get().timer.startedAt === null ? null : Date.now() } }),

        // can come from the address of the page before the saved data is read: it must not be replaced by it
        setCatalogLanguage: (catalogLanguage) => void loadSavedData(api).then(() => set({ catalogLanguage })),

        startSync: (userId) => set(withSyncStarted(get(), userId)),
        finishSync: (userId, answer, sent) => set(withSyncFinished(get(), userId, answer, sent)),
    }),
    {
        name: "languages",
        version: 1,
        // the lesson position is saved while the audio plays
        saveDelay: 1000,
        save: ({ settings, history, words, progress, activity, catalogLanguage, timer, sync }) =>
            ({ settings, history, words, progress, activity, catalogLanguage, timer, sync }),
        repair: repairLanguagesData,
    },
)
