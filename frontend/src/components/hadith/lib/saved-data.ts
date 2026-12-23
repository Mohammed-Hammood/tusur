import { HADITH_DEFAULT_BOOK, HADITH_FONT_SIZE, HADITH_PAGE_SIZE, HADITH_PAGE_SIZES, HADITH_FONTS, HADITH_LINE_HEIGHT, HADITH_MAX_SAVED, HADITH_NOTE_MAX_LENGTH, LEVEL_FILTERS, TRADITION_FILTERS, TRANSLATION_SETTINGS } from "../constants"
import type { HadithReadingT, HadithStorageT, LastReadT, LevelFilterT, TraditionFilterT, TranslationSettingT } from "../types"

const BOOK_KEY = /^[a-z0-9_]+$/
const HADITH_ID = /^[a-z0-9_]+:[\w:.-]+$/
const HEX = /^#[0-9a-f]{6}$/i
const HADITH_NUMBER = /^[\w:.-]{1,20}$/
/** "Continue reading" is kept for this many books at most (there are 16). */
const MAX_LAST_READ = 50

/** The reading settings of the first visit (and of "Reset settings"): Amiri, 20px, the theme's colours. */
export const hadithReadingDefaults = (): HadithReadingT => ({
    fontSize: 20,
    lineHeight: 2.1,
    fontFamily: "Amiri",
    backgroundColor: "",
})

/** The first visit: Sahih al-Bukhari, every tradition and grade, the translation in the interface language. */
export const hadithDefaults = (): HadithStorageT => ({
    bookKey: HADITH_DEFAULT_BOOK,
    traditionFilter: "all",
    level: "all",
    translation: "auto",
    pageSize: HADITH_PAGE_SIZE,
    ...hadithReadingDefaults(),
    savedIds: [],
    savedNotes: {},
    lastRead: {},
})

const clamp = (value: unknown, { min, max }: { min: number; max: number }, fallback: number): number =>
    typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback

/** Reading settings with every value valid (anything read back, or a change from the settings card). */
export function repairHadithReading(data: Partial<Record<keyof HadithReadingT, unknown>>): HadithReadingT {
    const defaults = hadithReadingDefaults()
    return {
        fontSize: Math.round(clamp(data.fontSize, HADITH_FONT_SIZE, defaults.fontSize)),
        lineHeight: Math.round(clamp(data.lineHeight, HADITH_LINE_HEIGHT, defaults.lineHeight) * 100) / 100,
        fontFamily: pick<string>(HADITH_FONTS, data.fontFamily, defaults.fontFamily),
        backgroundColor: typeof data.backgroundColor === "string" && HEX.test(data.backgroundColor) ? data.backgroundColor : defaults.backgroundColor,
    }
}

const pick = <T,>(options: readonly T[], value: unknown, fallback: T): T => (options.includes(value as T) ? (value as T) : fallback)

/** Anything read from the storage (nothing, an older version, a hand-edited value...) -> valid saved data. */
export function repairHadithData(saved: unknown): HadithStorageT {
    const defaults = hadithDefaults()
    const data = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof HadithStorageT, unknown>>
    const savedIds = Array.isArray(data.savedIds)
        ? data.savedIds.filter((id): id is string => typeof id === "string" && HADITH_ID.test(id))
        : []
    return {
        bookKey: typeof data.bookKey === "string" && BOOK_KEY.test(data.bookKey) ? data.bookKey : defaults.bookKey,
        traditionFilter: pick<TraditionFilterT>(TRADITION_FILTERS, data.traditionFilter, defaults.traditionFilter),
        level: pick<LevelFilterT>(LEVEL_FILTERS, data.level, defaults.level),
        translation: pick<TranslationSettingT>(TRANSLATION_SETTINGS, data.translation, defaults.translation),
        pageSize: pick<number>(HADITH_PAGE_SIZES, data.pageSize, defaults.pageSize),
        ...repairHadithReading(data),
        savedIds: [...new Set(savedIds)].slice(0, HADITH_MAX_SAVED),
        savedNotes: repairNotes(data.savedNotes, savedIds),
        lastRead: repairLastRead(data.lastRead),
    }
}

/** The "Continue reading" places, keeping only valid ones. */
function repairLastRead(value: unknown): Record<string, LastReadT> {
    if (!value || typeof value !== "object" || Array.isArray(value)) return {}
    const valid = Object.entries(value as Record<string, unknown>).flatMap(([bookKey, place]) => {
        if (!BOOK_KEY.test(bookKey) || !place || typeof place !== "object") return []
        const { number, reference } = place as Record<string, unknown>
        if (typeof number !== "string" || !HADITH_NUMBER.test(number)) return []
        return [[bookKey, { number, reference: typeof reference === "string" ? reference.slice(0, 40) : "" }] as const]
    })
    return Object.fromEntries(valid.slice(0, MAX_LAST_READ))
}

/** The notes of the saved hadith (a note of a hadith no longer saved is dropped). */
function repairNotes(value: unknown, savedIds: string[]): Record<string, string> {
    if (!value || typeof value !== "object" || Array.isArray(value)) return {}
    const valid = Object.entries(value as Record<string, unknown>).flatMap(([id, note]) =>
        savedIds.includes(id) && typeof note === "string" && note.trim() ? [[id, note.trim().slice(0, HADITH_NOTE_MAX_LENGTH)] as const] : [],
    )
    return Object.fromEntries(valid)
}
