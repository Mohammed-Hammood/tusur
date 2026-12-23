import { translateWith } from "@/components/shared/translator"
import i18nConfig from "@/shared/i18n/i18n-config"
import { lessonWords, translateWords } from "../lib"
import { fetchWordTranslations, saveWordTranslations } from "./languages-api"

/** The free translator that answers the browser and takes many words at once. */
export const WORDS_TRANSLATOR = "google"

/**
 * Translates the words of a lesson that have no translation yet into every language of the interface and saves
 * them as general translations (`lessonId`: the id of the API). An admin corrects them in the word translations modal.
 */
export async function fillWordTranslations(lessonId: number, text: string, language: string, token: string | null): Promise<void> {
    const words = lessonWords(text, language)
    for (const target of i18nConfig.locales) {
        if (target === language) continue
        const known = new Set((await fetchWordTranslations(lessonId, target, token)).map((item) => item.word))
        const missing = words.filter((word) => !known.has(word))
        if (missing.length === 0) continue
        const found = await translateWords(missing, (part) => translateWith(WORDS_TRANSLATOR, { text: part, from: language, to: target }))
        await saveWordTranslations(lessonId, target, [...found].map(([word, translation]) => ({ word, translation: translation.slice(0, 500), only_here: false })), token, true)
    }
}
