import { createPersistedStore } from "@/shared/lib/persisted-store"
import { HADITH_MAX_SAVED, HADITH_NOTE_MAX_LENGTH } from "../constants"
import { hadithDefaults, hadithReadingDefaults, repairHadithData, repairHadithReading } from "../lib/saved-data"
import type { HadithReadingT, HadithStorageT, LastReadT, LevelFilterT, TraditionFilterT, TranslationSettingT } from "../types"

type HadithStore = HadithStorageT & {
    /** False until the saved data was read (the server and the first render do not know it). */
    loaded: boolean
    /** Reads the saved data (after mounting, so the server and the first render match). */
    load: () => Promise<void>
    setBook: (bookKey: string) => void
    setTraditionFilter: (traditionFilter: TraditionFilterT) => void
    setLevel: (level: LevelFilterT) => void
    setTranslation: (translation: TranslationSettingT) => void
    setPageSize: (pageSize: number) => void
    /** Changes reading settings (font size, line height, font, background); every value is checked. */
    setReading: (patch: Partial<HadithReadingT>) => void
    resetReading: () => void
    /** Saves a hadith (first in the list) or removes it. */
    toggleSaved: (id: string) => void
    clearSaved: () => void
    /** The note of a saved hadith; empty removes it. */
    setSavedNote: (id: string, note: string) => void
    /** Remembers the hadith opened on its own page, for "Continue reading" in its book. */
    setLastRead: (bookKey: string, place: LastReadT) => void
    resetFilters: () => void
}

/** The chosen book, the filters, the settings and the saved hadith, kept on this device under `wot:hadith` (see `createPersistedStore`). */
export const useHadithStore = createPersistedStore<HadithStore, HadithStorageT>(
    (set, get, api) => ({
        ...hadithDefaults(),
        loaded: false,
        load: async () => {
            if (!api.persist.hasHydrated()) await api.persist.rehydrate()
            set({ loaded: true })
        },
        setBook: (bookKey) => set({ bookKey }),
        setTraditionFilter: (traditionFilter) => set({ traditionFilter }),
        setLevel: (level) => set({ level }),
        setTranslation: (translation) => set({ translation }),
        setPageSize: (pageSize) => set({ pageSize }),
        setReading: (patch) => {
            const { fontSize, lineHeight, fontFamily, backgroundColor } = get()
            set(repairHadithReading({ fontSize, lineHeight, fontFamily, backgroundColor, ...patch }))
        },
        resetReading: () => set(hadithReadingDefaults()),
        toggleSaved: (id) => {
            const { savedIds, savedNotes } = get()
            if (savedIds.includes(id)) {
                const { [id]: _removed, ...notes } = savedNotes
                set({ savedIds: savedIds.filter((item) => item !== id), savedNotes: notes })
            } else set({ savedIds: [id, ...savedIds].slice(0, HADITH_MAX_SAVED) })
        },
        clearSaved: () => set({ savedIds: [], savedNotes: {} }),
        setSavedNote: (id, note) => {
            const { [id]: _old, ...notes } = get().savedNotes
            const text = note.trim().slice(0, HADITH_NOTE_MAX_LENGTH)
            set({ savedNotes: text ? { ...notes, [id]: text } : notes })
        },
        setLastRead: (bookKey, place) => set({ lastRead: { ...get().lastRead, [bookKey]: place } }),
        resetFilters: () => {
            const { traditionFilter, level } = hadithDefaults()
            set({ traditionFilter, level })
        },
    }),
    {
        name: "hadith",
        version: 1,
        // the sliders change the values continuously
        saveDelay: 300,
        save: ({ bookKey, traditionFilter, level, translation, pageSize, fontSize, lineHeight, fontFamily, backgroundColor, savedIds, savedNotes, lastRead }) =>
            ({ bookKey, traditionFilter, level, translation, pageSize, fontSize, lineHeight, fontFamily, backgroundColor, savedIds, savedNotes, lastRead }),
        repair: repairHadithData,
    },
)
