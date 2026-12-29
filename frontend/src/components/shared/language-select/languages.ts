import { LOCALE_FLAGS, type FlagName } from "@/components/shared/icons/flag"

/**
 * The languages of the content (articles, trackers...): the same five as the site's languages, with the
 * same codes as the new API (backend/core/choices.py `Language`) and the site's locales.
 * A piece of content is written in one of them; the visitor's site language is another thing.
 */
export const CONTENT_LANGUAGES = ["en", "ar", "fa", "es", "ru"] as const satisfies readonly LocaleT[]
export type ContentLanguageT = (typeof CONTENT_LANGUAGES)[number]

/** The names of the old API ("english"...), also the translation keys of the names (`language_<name>`, common.json). */
const NAMES: Record<ContentLanguageT, string> = { en: "english", ar: "arabic", fa: "persian", es: "spanish", ru: "russian" }
const CODES: Record<string, ContentLanguageT> = Object.fromEntries(
    Object.entries(NAMES).map(([code, name]) => [name, code as ContentLanguageT])
)

export const isContentLanguage = (value: string): value is ContentLanguageT =>
    (CONTENT_LANGUAGES as readonly string[]).includes(value)

/** The code of a language given as a code ("ar") or as a name of the old API ("arabic"); undefined otherwise ("all"). */
export const toLanguageCode = (value: string | null | undefined): ContentLanguageT | undefined =>
    value ? (isContentLanguage(value) ? value : CODES[value]) : undefined

/** The name the old API uses ("ar" -> "arabic"), for the apps that still call it. */
export const toLanguageName = (code: ContentLanguageT): string => NAMES[code]

/** The translation key of the language's name, in common.json ("ar" -> "language_arabic"). */
export const languageLabelKey = (code: ContentLanguageT): string => `language_${NAMES[code]}`

export const languageFlag = (code: ContentLanguageT): FlagName => LOCALE_FLAGS[code]

/** Arabic and Persian are written right to left (accepts a code or an old name). */
export const isRtlLanguage = (value: string | null | undefined): boolean => {
    const code = toLanguageCode(value)
    return code === "ar" || code === "fa"
}

/** `dir` of a text written in that language. */
export const languageDir = (value: string | null | undefined): "rtl" | "ltr" => (isRtlLanguage(value) ? "rtl" : "ltr")
