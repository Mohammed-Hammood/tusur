/**
 * Finds the words of a search in a hadith's text, to highlight them.
 * The rules are those of the server's search (backend/hadith/text.py, `normalize`), so a word is marked when the
 * search found it: no diacritics, tatweel or zero-width joiners; one form of alef, ya, waw, ha and ta marbuta;
 * the Persian ی and ک as the Arabic ي and ك; lower case; no accents ("está" as "esta", "ё" as "е").
 */

/** Diacritics (harakat, Quranic marks), tatweel and the zero-width (non-)joiner: skipped. */
const IGNORED = /[ؐ-ًؚ-ٰٟۖ-ۭـ‌‍]/
const COMBINING = /\p{M}/gu
const LETTERS: Record<string, string> = {
    "آ": "ا", // آ
    "أ": "ا", // أ
    "إ": "ا", // إ
    "ٱ": "ا", // ٱ
    "ى": "ي", // ى
    "ی": "ي", // Persian ya
    "ئ": "ي", // ئ
    "ک": "ك", // Persian kaf
    "ؤ": "و", // ؤ
    "ة": "ه", // ة
    "ۀ": "ه", // ۀ
}
/** Like the server, which cuts longer queries. */
const MAX_QUERY_LENGTH = 100

/** One character as the search reads it: "" when it is skipped, sometimes several characters. */
function normalizeChar(char: string): string {
    if (IGNORED.test(char)) return ""
    const letter = (LETTERS[char] ?? char).toLowerCase()
    return letter.normalize("NFD").replace(COMBINING, "")
}

/** The text as the search reads it, and for each of its characters the position of the character it came from. */
function normalizeWithMap(text: string): { normalized: string; origin: number[] } {
    let normalized = ""
    const origin: number[] = []
    let index = 0
    for (const char of text) {
        for (const piece of normalizeChar(char)) {
            normalized += piece
            origin.push(index)
        }
        index += char.length
    }
    return { normalized, origin }
}

/** A text as the search reads it (no diacritics, one form of alef...): what `isnad.ts` compares its words with. */
export const normalizeForSearch = (text: string): string => normalizeWithMap(text).normalized

/** The words of a query, normalized like the texts (every one must be found by the search). */
export function searchTerms(query: string): string[] {
    return normalizeWithMap(query.slice(0, MAX_QUERY_LENGTH)).normalized.split(/\s+/).filter(Boolean)
}

export type TextPartT = { text: string; match: boolean }

/** The text cut into parts, the parts that match a search word marked. One unmarked part when nothing matches. */
export function highlightParts(text: string, terms: string[]): TextPartT[] {
    if (!text || terms.length === 0) return [{ text, match: false }]
    const { normalized, origin } = normalizeWithMap(text)
    const ranges: [number, number][] = []
    for (const term of terms) {
        for (let at = normalized.indexOf(term); at !== -1; at = normalized.indexOf(term, at + term.length)) {
            let end = origin[at + term.length - 1] + 1
            // the diacritics written on the last letter belong to the match
            while (end < text.length && IGNORED.test(text[end])) end += 1
            ranges.push([origin[at], end])
        }
    }
    if (ranges.length === 0) return [{ text, match: false }]

    ranges.sort((a, b) => a[0] - b[0])
    const parts: TextPartT[] = []
    let position = 0
    for (const [start, end] of ranges) {
        if (end <= position) continue
        const from = Math.max(start, position)
        if (from > position) parts.push({ text: text.slice(position, from), match: false })
        const last = parts[parts.length - 1]
        // overlapping or touching matches make one mark
        if (last?.match && from === position) last.text += text.slice(from, end)
        else parts.push({ text: text.slice(from, end), match: true })
        position = end
    }
    if (position < text.length) parts.push({ text: text.slice(position), match: false })
    return parts
}
