export type TraditionT = "sunni" | "shia"
export type TraditionFilterT = "all" | TraditionT
/** muwaththaq: a Shia grade, reliable through a narrator who is not Imami. */
export type GradeLevelT = "sahih" | "hasan" | "muwaththaq" | "daif" | "other"
export type LevelFilterT = "all" | GradeLevelT | "ungraded"
/** book: the book's order; reverse: from its end; shortest / longest: by the length of the Arabic text. */
export type HadithOrderT = "book" | "reverse" | "shortest" | "longest"
/** The languages a hadith can be translated into (the English comes with the data, the others are added by the admin). */
export type TranslationLanguageT = "en" | "fa" | "es" | "ru"
/** The translation shown under the Arabic: "auto" = the interface language (English when it has none, e.g. Arabic), "off" = none. */
export type TranslationSettingT = "auto" | "off" | TranslationLanguageT

/** One scholar's own judgment of one narration. */
export type GradingT = {
    scholar: string
    /** As the source gives it (Arabic or English). */
    label: string
    level: GradeLevelT
}

/** The one shape every book is normalized to. Missing text fields are empty strings. */
export type HadithT = {
    /** "<bookKey>:<number>" */
    id: string
    bookKey: string
    bookTitle: string
    bookTitleAr: string
    tradition: TraditionT
    compiler: string
    number: string
    reference: string
    sectionId: string
    sectionTitle: string
    arabic: string
    english: string
    /** Translations added gradually by the admin; empty strings until then. */
    persian: string
    spanish: string
    russian: string
    /** Name after a leading "Narrated X:" of the English text; empty when not stated that way. */
    narrator: string
    gradings: GradingT[]
    /** The fields of the source data an admin corrected ("arabic", "english", "narrator"): a new import keeps them. */
    edited: string[]
}

export type BookSectionT = {
    id: string
    title: string
    count: number
}

export type BookSummaryT = {
    key: string
    title: string
    titleAr: string
    tradition: TraditionT
    compiler: string
    license: string
    count: number
    gradedCount: number
    scholars: string[]
    sections: BookSectionT[]
    /** How many of its hadith the admins translated, per language (the English comes with the data: not counted). */
    translated: Partial<Record<TranslationLanguageT, number>>
}

/** One page of the list, as the app keeps it (`page` counts from 0). */
export type HadithPageT = {
    items: HadithT[]
    total: number
    page: number
    hasMore: boolean
}

export type HadithQueryT = {
    book: string
    /** Search every book (of `tradition`) instead of `book`; chapters do not apply then. */
    allBooks: boolean
    /** Which books a search of every book reads (ignored with one book). */
    tradition: TraditionFilterT
    /** Empty: every chapter. */
    section: string
    q: string
    level: LevelFilterT
    /** Only the hadith that have this translation; empty: every hadith. */
    translated: TranslationLanguageT | ""
    /** Only the hadith of this narrator (as `narrator` gives it); empty: every narrator. */
    narrator: string
    order: HadithOrderT
    page: number
    /** Hadith in one page. */
    limit: number
}

/** The filters of a search of every book that the counts by book follow (no book, chapter, order or page). */
export type HadithSearchT = Pick<HadithQueryT, "tradition" | "q" | "level" | "translated" | "narrator">

/** How many hadith of a book match a search of every book. */
export type BookCountT = { book: string; count: number }

/** How the hadith text is drawn (the settings card). */
export type HadithReadingT = {
    /** Size of the Arabic text, in px (the English translation is drawn smaller, in proportion). */
    fontSize: number
    lineHeight: number
    /** One of HADITH_FONTS. */
    fontFamily: string
    /** Background of the hadith cards ("#rrggbb"); empty: the colours of the site theme. */
    backgroundColor: string
}

/** What is saved on this device under `wot:hadith`. */
export type HadithStorageT = HadithReadingT & {
    bookKey: string
    traditionFilter: TraditionFilterT
    level: LevelFilterT
    translation: TranslationSettingT
    /** Hadith in one page of the list (one of HADITH_PAGE_SIZES). */
    pageSize: number
    /** Saved hadith ids: "<bookKey>:<number>", newest first. */
    savedIds: string[]
    /** The user's notes on saved hadith, by id (at most HADITH_NOTE_MAX_LENGTH characters). */
    savedNotes: Record<string, string>
    /** The last hadith opened on its own page, by book: "Continue reading" brings the reader back to it. */
    lastRead: Record<string, LastReadT>
}

export type LastReadT = {
    number: string
    /** As the book cites it ("1:1"); empty when the book has none. */
    reference: string
}
