import type { TranslatorT } from "@/shared/types/languages-reader"

/** An article in the "Recently read" list of the article page. */
export type ArticleHistoryItemT = {
    id: number
    title: string
    /** Address of the article page (without the locale). */
    path: string
    image?: string
    /** The article's own language: its title is shown in its direction. */
    language?: LocaleT
    /** ISO date of the last time it was opened. */
    opened: string
}

/** Reading settings of the article page (saved on this device, under `wot:article-settings`). */
export type ArticleSettingsT = {
    maxWidth: number
    fontSize: number
    backgroundColor: string
    fontColor: string
    /** "site": the font of the site settings. */
    fontFamily: string
    /** Space between the lines of the article text (a multiple of the font size). */
    lineHeight: number
    /** Translates the text selected in the article. */
    translator: TranslatorT
    /** The language the selection is translated to: a language code, or "ui" for the interface language. */
    translateTo: string
}
