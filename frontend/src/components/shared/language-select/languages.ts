import { LOCALE_FLAGS, type FlagName } from "@/components/shared/icons/flag"

/**
 * The languages of the content (articles, quotes, trackers...): the same five as the site's languages, with the
 * same codes as the new API (backend/core/choices.py `Language`) and the site's locales.
 * A piece of content is written in one of them; the visitor's site language is another thing.
 */
export const CONTENT_LANGUAGES = ["en", "ar", "fa", "es", "ru"] as const satisfies readonly LocaleT[]
export type ContentLanguageT = (typeof CONTENT_LANGUAGES)[number]

/** The translation keys of the names (`language_<name>`, common.json). */
const NAMES: Record<ContentLanguageT, string> = { en: "english", ar: "arabic", fa: "persian", es: "spanish", ru: "russian" }

export const isContentLanguage = (value: string): value is ContentLanguageT =>
    (CONTENT_LANGUAGES as readonly string[]).includes(value)

/** The content language of a value ("ar", or a locale like the site's language); undefined otherwise ("all"). */
export const toLanguageCode = (value: string | null | undefined): ContentLanguageT | undefined =>
    value && isContentLanguage(value) ? value : undefined

/** The translation key of the language's name, in common.json ("ar" -> "language_arabic"). */
export const languageLabelKey = (code: ContentLanguageT): string => `language_${NAMES[code]}`

export const languageFlag = (code: ContentLanguageT): FlagName => LOCALE_FLAGS[code]

/** Arabic and Persian are written right to left. */
export const isRtlLanguage = (value: string | null | undefined): boolean => {
    const code = toLanguageCode(value)
    return code === "ar" || code === "fa"
}

/** `dir` of a text written in that language. */
export const languageDir = (value: string | null | undefined): "rtl" | "ltr" => (isRtlLanguage(value) ? "rtl" : "ltr")
