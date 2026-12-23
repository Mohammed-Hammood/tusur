import { TRANSLATION_FIELD, TRANSLATION_LANGUAGES } from "../constants"
import type { HadithT, TranslationLanguageT, TranslationSettingT } from "../types"

export type ShownTranslationT = {
    language: TranslationLanguageT
    /** Empty: this hadith has no translation in that language yet (only a short note is shown, never another language). */
    text: string
}

/** The language of a setting: "auto" follows the interface ("ar" and any other: English); null for "off". */
export const translationLanguage = (setting: TranslationSettingT, interfaceLanguage: string): TranslationLanguageT | null => {
    if (setting === "off") return null
    if (setting !== "auto") return setting
    return (TRANSLATION_LANGUAGES as readonly string[]).includes(interfaceLanguage) ? interfaceLanguage as TranslationLanguageT : "en"
}

/**
 * How many hadith of a book have the reader's translation, "42/7580"; empty for English (it comes with the data) or
 * when the translation is off.
 */
export function translationProgress(book: { count: number; translated: Partial<Record<TranslationLanguageT, number>> }, language: TranslationLanguageT | null): string {
    if (!language || language === "en") return ""
    return `${book.translated[language] ?? 0}/${book.count}`
}

/** The translation shown under the Arabic: only the chosen language (its text is empty while it is missing); null for "off". */
export function pickTranslation(hadith: HadithT, setting: TranslationSettingT, interfaceLanguage: string): ShownTranslationT | null {
    const language = translationLanguage(setting, interfaceLanguage)
    if (!language) return null
    return { language, text: String(hadith[TRANSLATION_FIELD[language]] ?? "") }
}
