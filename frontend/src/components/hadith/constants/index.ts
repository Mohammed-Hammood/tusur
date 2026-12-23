import type { GradeLevelT, HadithOrderT, HadithT, LevelFilterT, TraditionFilterT, TranslationLanguageT, TranslationSettingT } from "../types"

/** Hadith in one page of the list, as first chosen; the reader picks one of HADITH_PAGE_SIZES (the API allows up to 100). */
export const HADITH_PAGE_SIZE = 10
export const HADITH_PAGE_SIZES: readonly number[] = [10, 30, 50, 100]
export const HADITH_MAX_SAVED = 200
/** The longest note on a saved hadith (backend/favorites NOTE_MAX_LENGTH). */
export const HADITH_NOTE_MAX_LENGTH = 1000
/** The backend reads the first 100 characters of a search. */
export const HADITH_MAX_QUERY_LENGTH = 100
/** Longer Arabic texts are folded to a few lines until "Show more". */
export const HADITH_LONG_TEXT_LENGTH = 700
/** The book of the first visit. */
export const HADITH_DEFAULT_BOOK = "sahih_al_bukhari"
/** The value of "All chapters" in the chapter select (a Select item cannot have an empty value). */
export const ALL_SECTIONS = "all"
/** The query of the books as the API has them now (the admins' translation progress): the edit modal reloads it after a save. */
export const FRESH_BOOKS_KEY = ["hadith-books-fresh"]

export const TRANSLATION_LANGUAGES: readonly TranslationLanguageT[] = ["en", "fa", "es", "ru"]
export const TRANSLATION_SETTINGS: readonly TranslationSettingT[] = ["auto", "off", ...TRANSLATION_LANGUAGES]
/** The field of a hadith that holds each translation. */
export const TRANSLATION_FIELD: Record<TranslationLanguageT, keyof HadithT> = { en: "english", fa: "persian", es: "spanish", ru: "russian" }
/** The name of each language in itself (the select of the settings card). */
export const TRANSLATION_NAME: Record<TranslationLanguageT, string> = { en: "English", fa: "فارسی", es: "Español", ru: "Русский" }

export const HADITH_ORDERS: readonly HadithOrderT[] = ["book", "reverse", "shortest", "longest"]
export const TRADITION_FILTERS: readonly TraditionFilterT[] = ["all", "sunni", "shia"]
export const GRADE_LEVELS: readonly GradeLevelT[] = ["sahih", "hasan", "muwaththaq", "daif", "other"]
export const LEVEL_FILTERS: readonly LevelFilterT[] = ["all", "sahih", "hasan", "muwaththaq", "daif", "ungraded"]

/** Reading settings of the hadith text (the settings card): size in px and line height of the Arabic text. */
export const HADITH_FONT_SIZE = { min: 14, max: 40, step: 1 } as const
export const HADITH_LINE_HEIGHT = { min: 1.4, max: 3, step: 0.05 } as const
/**
 * Fonts of the Arabic text. Amiri (the default) is loaded by app/[locale]/hadith/layout.tsx and Noto Sans Arabic
 * by globals.css; the others are system fonts, shown only when the device has them (the browser falls back otherwise).
 */
export const HADITH_FONTS = ["Amiri", "Noto Sans Arabic", "times new roman", "system-ui", "sans-serif", "Segoe UI", "Tahoma", "Arial"] as const
export const HADITH_BUNDLED_FONTS: readonly string[] = ["Amiri", "Noto Sans Arabic", "times new roman", "system-ui"]

/** The color of every grade (the `grade-*` tokens of styles/globals.css). */
export const LEVEL_DOT_CLASS: Record<GradeLevelT, string> = {
    sahih: "bg-grade-sahih",
    hasan: "bg-grade-hasan",
    muwaththaq: "bg-grade-muwaththaq",
    daif: "bg-grade-daif",
    other: "bg-grade-other",
}

export const LEVEL_BADGE_CLASS: Record<GradeLevelT, string> = {
    sahih: "border-grade-sahih/60 bg-grade-sahih/10",
    hasan: "border-grade-hasan/60 bg-grade-hasan/10",
    muwaththaq: "border-grade-muwaththaq/60 bg-grade-muwaththaq/10",
    daif: "border-grade-daif/60 bg-grade-daif/10",
    other: "border-border bg-muted",
}
