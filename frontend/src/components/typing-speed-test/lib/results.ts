import type { TypingSpeedTestHistoryItemT, TypingSpeedTestSettingsT } from "../types"

type LanguageT = TypingSpeedTestSettingsT["language"]

/** The keys missed most often, at most `limit`, with the number of mistakes. */
export const topMisses = (misses: Record<string, number>, limit: number): [string, number][] =>
    Object.entries(misses).sort((a, b) => b[1] - a[1]).slice(0, limit)

/**
 * Keyboard rows of each language (the characters of the keys without Shift), used for the mistakes heatmap.
 * A key that is not on the map (a symbol typed with Shift in Arabic, for example) is still listed in the top keys.
 */
export const KEYBOARD_ROWS: Record<LanguageT, string[]> = {
    english: ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"],
    spanish: ["º1234567890'¡", "qwertyuiop`+", "asdfghjklñ´ç", "<zxcvbnm,.-"],
    russian: ["ё1234567890-=", "йцукенгшщзхъ\\", "фывапролджэ", "ячсмитьбю."],
    arabic: ["ذ1234567890-=", "ضصثقفغعهخحجد\\", "شسيبلاتنمكط", "ئءؤرىةوزظ"],
    persian: ["۱۲۳۴۵۶۷۸۹۰-=", "ضصثقفغعهخحجچ", "شسیبلاتنمکگ", "ظطزرذدپو./"],
}

/** Characters typed with Shift on the English keyboard -> the key they are on. */
const ENGLISH_SHIFT: Record<string, string> = Object.fromEntries(
    Array.from('~!@#$%^&*()_+{}|:"<>?').map((char, i) => [char, "`1234567890-=[]\\;',./"[i]]),
)

/** The key of the keyboard map that types `char` ("A" -> "a", "!" -> "1" in English). */
export function keyOf(char: string, language: LanguageT): string {
    const lower = char.toLocaleLowerCase()
    if (language === "english") return ENGLISH_SHIFT[char] ?? lower
    return lower
}

/** Whether `char` is typed with Shift (a capital letter, or a symbol on the upper half of an English key). */
export const needsShift = (char: string, language: LanguageT): boolean =>
    char !== char.toLocaleLowerCase() || (language === "english" && char in ENGLISH_SHIFT)

/** Adds up the mistakes of the keys (for the heatmap: "A" and "a" are one key). */
export function missesByKey(misses: Record<string, number>, language: LanguageT): Record<string, number> {
    const keys: Record<string, number> = {}
    for (const [char, count] of Object.entries(misses)) {
        const key = keyOf(char, language)
        keys[key] = (keys[key] ?? 0) + count
    }
    return keys
}

/** Length of a "weak keys" practice text. */
const PRACTICE_LENGTH = 900

/**
 * A practice text made of the words (of the loaded texts) that contain the missed keys.
 * Returns null when no word contains them (only spaces or symbols were missed, for example).
 */
export function practiceText(texts: string[], keys: string[], random: () => number = Math.random): string | null {
    const wanted = keys.map((key) => key.toLocaleLowerCase()).filter((key) => key.trim())
    if (!wanted.length) return null
    const words = Array.from(new Set(texts.join(" ").split(/\s+/)))
        .filter((word) => word && wanted.some((key) => word.toLocaleLowerCase().includes(key)))
    if (!words.length) return null

    const result: string[] = []
    let length = 0
    while (length < PRACTICE_LENGTH) {
        const word = words[Math.floor(random() * words.length)]
        result.push(word)
        length += word.length + 1
    }
    return result.join(" ")
}

/** Results that count for the best result and the progress: the same language and level, not a practice. */
export const comparableResults = (history: TypingSpeedTestHistoryItemT[], language: LanguageT, level: number) =>
    history.filter((item) => !item.practice && item.language === language && item.level === level)

/** The best speed among the results, or null when there are none. */
export const bestWpm = (results: TypingSpeedTestHistoryItemT[]): number | null =>
    results.length ? Math.max(...results.map((item) => item.wpm)) : null
