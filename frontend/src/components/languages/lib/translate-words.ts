/** A translation request carries at most this many characters (the limit of /api/translate and the length of an address). */
const MAX_CHARS = 900

/**
 * Translates a list of words with few requests: one word per line, the answer has the same lines.
 * A translator that joins or drops lines is asked again with half of the words, so a word never gets the
 * translation of another one. `translate` translates one text. Words without a translation are left out.
 */
export async function translateWords(words: string[], translate: (text: string) => Promise<string>): Promise<Map<string, string>> {
    const found = new Map<string, string>()

    const run = async (part: string[]): Promise<void> => {
        const lines = (await translate(part.join("\n"))).split("\n").map((line) => line.trim())
        if (lines.length !== part.length && part.length > 1) {
            const half = Math.ceil(part.length / 2)
            await run(part.slice(0, half))
            await run(part.slice(half))
            return
        }
        part.forEach((word, i) => { if (lines[i]) found.set(word, lines[i]) })
    }

    let part: string[] = []
    let length = 0
    for (const word of words) {
        if (part.length && length + word.length + 1 > MAX_CHARS) {
            await run(part)
            part = []
            length = 0
        }
        part.push(word)
        length += word.length + 1
    }
    if (part.length) await run(part)
    return found
}
