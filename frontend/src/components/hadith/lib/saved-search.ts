import { normalizeForSearch } from "./highlight"
import type { HadithT } from "../types"

/**
 * True when every word of the search (`searchTerms`) is found in the saved hadith: its texts, its book, its number,
 * its narrator or the user's note on it. `extra` adds other texts (the book's title in the interface language).
 */
export function savedHadithMatches(hadith: HadithT, terms: string[], note = "", extra: string[] = []): boolean {
    if (terms.length === 0) return true
    const text = normalizeForSearch(
        [hadith.arabic, hadith.english, hadith.persian, hadith.spanish, hadith.russian, hadith.narrator, hadith.bookTitle, hadith.bookTitleAr, hadith.number, hadith.reference, note, ...extra].join("\n"),
    )
    return terms.every((term) => text.includes(term))
}
