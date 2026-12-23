// Combining accents (é, ё, ñ), Arabic vowel marks and tatweel, and zero-width joiners (used in Persian words).
const MARKS = /[\u0300-\u036f\u064b-\u065f\u0670\u0640\u200c\u200d]/g

// Letters that look or sound the same and are typed differently: wasla alef, alef maksura, Persian yeh and kaf, teh marbuta.
const LETTERS: Record<string, string> = {
    "\u0671": "\u0627",
    "\u0649": "\u064a",
    "\u06cc": "\u064a",
    "\u06a9": "\u0643",
    "\u0629": "\u0647",
}

/** Text for comparing in a search: no accents or vowel marks, one spelling per Arabic/Persian letter, Western digits, lower case. */
export function normalizeSearch(value: string): string {
    return value
        .normalize("NFD")
        .replace(MARKS, "")
        .toLowerCase()
        .replace(/[\u0671\u0649\u06cc\u06a9\u0629]/g, (letter) => LETTERS[letter])
        .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) & 0xf))
}
