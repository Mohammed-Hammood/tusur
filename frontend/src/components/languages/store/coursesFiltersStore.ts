import { create } from "zustand"
import { isContentLanguage } from "@/components/shared/language-select/languages"
import { loadSavedData } from "@/shared/lib/persisted-store"
import { defaultCoursesFilters } from "../constants"
import type { CoursesFiltersT } from "../types"
import { useReaderStore } from "./readerStore"

type CoursesFiltersStore = {
    /** null until the catalog is opened: the first language to learn depends on the interface language */
    filters: CoursesFiltersT | null
    /** Sets the defaults of the interface language once (a later visit of the catalog keeps the chosen filters). */
    initFilters: (uiLanguage: LocaleT) => void
    /** All filters at once (from the address of the page: /languages?lang=es&level=2...). */
    replaceFilters: (filters: CoursesFiltersT) => void
    /** Changes filters and goes back to page 1. */
    updateFilters: (patch: Partial<Omit<CoursesFiltersT, "page">>) => void
    setPage: (page: number) => void
    resetFilters: (uiLanguage: LocaleT) => void
}

/**
 * Filters of the course catalog (source, language, level, search, page, courses per page).
 * In a store, not in the page: going into a course and back keeps the language, level and page.
 * The filters are also in the address of the page (shareable); the chosen language is remembered on the device (reader store).
 */
export const useCoursesFiltersStore = create<CoursesFiltersStore>((set, get) => ({
    filters: null,

    initFilters(uiLanguage) {
        if (get().filters) return
        // the language chosen the last time (saved on the device) wins over the default
        // (unless it is a language the app no longer teaches); filters set meanwhile (from the address) win
        void loadSavedData(useReaderStore).then(() => {
            if (get().filters) return
            const saved = useReaderStore.getState().catalogLanguage
            set({ filters: { ...defaultCoursesFilters(uiLanguage), ...(saved && isContentLanguage(saved) ? { language: saved } : {}) } })
        })
    },

    replaceFilters(filters) {
        set({ filters })
        useReaderStore.getState().setCatalogLanguage(filters.language)
    },

    updateFilters(patch) {
        const { filters } = get()
        if (!filters) return
        set({ filters: { ...filters, ...patch, page: 1 } })
        if (patch.language) useReaderStore.getState().setCatalogLanguage(patch.language)
    },

    setPage(page) {
        const { filters } = get()
        if (filters) set({ filters: { ...filters, page } })
    },

    resetFilters(uiLanguage) {
        set({ filters: defaultCoursesFilters(uiLanguage) })
    },
}))
