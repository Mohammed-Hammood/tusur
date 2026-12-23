/** A word as it is compared and looked up: "Hola" and "hola" are the same word. */
export const wordKey = (text: string, lang: string): string => {
    const word = text.trim()
    try {
        return word.toLocaleLowerCase(lang)
    } catch {
        return word.toLowerCase() // a LingQ code the browser does not know ("srp")
    }
}

/** One saved word per language. */
export const savedWordKey = (lang: string, text: string): string => `${lang}|${wordKey(text, lang)}`
