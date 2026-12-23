import { create } from "zustand"
import type { HadithOrderT, TranslationLanguageT } from "../types"

/** The page of the list, with the filters it belongs to (`hadithFiltersKey`): other filters start on the first page. */
export type ListPageT = { key: string; index: number }

type HadithViewStore = {
    query: string
    /** The search reads every book (of the tradition filter) instead of the chosen one. */
    allBooks: boolean
    /** Only the hadith translated into this language; empty: every hadith. */
    translated: TranslationLanguageT | ""
    /** Only the hadith of this narrator; empty: every narrator. */
    narrator: string
    /** Empty: every chapter of the book. */
    sectionId: string
    order: HadithOrderT
    /** The filters' "Type": the saved hadith instead of the book. */
    savedOnly: boolean
    page: ListPageT
    setQuery: (query: string) => void
    setAllBooks: (allBooks: boolean) => void
    setTranslated: (translated: TranslationLanguageT | "") => void
    setNarrator: (narrator: string) => void
    setSectionId: (sectionId: string) => void
    setOrder: (order: HadithOrderT) => void
    setSavedOnly: (savedOnly: boolean) => void
    setPage: (page: ListPageT) => void
}

/** What the page shows now. Kept only in memory (and in the address): every visit starts on the whole book. */
export const useHadithViewStore = create<HadithViewStore>()((set) => ({
    query: "",
    allBooks: false,
    translated: "",
    narrator: "",
    sectionId: "",
    order: "book",
    savedOnly: false,
    page: { key: "", index: 0 },
    setQuery: (query) => set({ query }),
    setAllBooks: (allBooks) => set({ allBooks }),
    setTranslated: (translated) => set({ translated }),
    setNarrator: (narrator) => set({ narrator }),
    setSectionId: (sectionId) => set({ sectionId }),
    setOrder: (order) => set({ order }),
    setSavedOnly: (savedOnly) => set({ savedOnly }),
    setPage: (page) => set({ page }),
}))
