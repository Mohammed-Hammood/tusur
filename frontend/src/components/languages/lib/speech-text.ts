/** Where a long text may be cut, the best places first: after a sentence, after a clause, after a word. */
const CUT_AFTER = [/[.!?…。！？؟۔]+["'»”’)\]]*/gu, /[,;:—،؛，、；：]+/gu, /\s+/gu]

/** End of the last match of `pattern` in `text` (0: none). */
const lastCut = (text: string, pattern: RegExp): number => {
    let end = 0
    for (const match of text.matchAll(pattern)) end = match.index + match[0].length
    return end
}

/**
 * Cuts a text into parts of at most `max` characters, the most the online voices read in one request.
 * A cut falls where a reader would pause, and inside a word only when there is no other place
 * (Chinese, Japanese and Thai write no spaces).
 */
export const splitForSpeech = (text: string, max: number): string[] => {
    const parts: string[] = []
    let rest = text.trim().replace(/\s+/g, " ")
    while (rest.length > max) {
        const head = rest.slice(0, max)
        // a cut in the first third would leave a very short part: the next kind of place is better
        let end = CUT_AFTER.map((pattern) => lastCut(head, pattern)).find((cut) => cut > max / 3) ?? max
        // never between the two halves of one character (emoji, rare Chinese characters)
        if (/[\uD800-\uDBFF]/.test(rest[end - 1])) end -= 1
        parts.push(rest.slice(0, end).trim())
        rest = rest.slice(end).trim()
    }
    if (rest) parts.push(rest)
    return parts
}
