import { normalizeForSearch } from "./highlight"

/**
 * The chain of narrators (isnad) at the start of an Arabic hadith, for the books whose English gives no narrator
 * (most Shia books, part of Abu Dawud): "A عن B عن C قال سمعت أبا عبد الله (ع) يقول ...".
 * The chain ends where the speech starts: at the first «قال / يقول / أنه...» not followed by a word of transmission
 * («حدثنا», «أخبرني»...). «سمعت / سألت X» stays in the chain, up to the next «يقول / قال / عن»; so does «أنّ X» when
 * «قال / يقول» follows it closely (Abu Dawud: «عن ثابت، أنّ أنس بن مالك قال»: Anas is the last narrator).
 * Null when no chain is found the usual way (better nothing than a wrong cut).
 */

/** The words, normalized like the search (no diacritics, one form of alef...). */
const TRANSMISSION = new Set(["حدثنا", "حدثني", "اخبرنا", "اخبرني", "انبانا", "انباني", "وحدثنا", "وحدثني", "واخبرنا", "واخبرني"])
const HEARD = new Set(["سمعت", "سالت", "سمع", "سال", "سمعنا", "سالنا"])
const SPEECH = new Set(["قال", "قالت", "قالا", "قالوا", "يقول", "تقول", "فقال", "فقالت", "انه", "انها", "ان"])
const FROM = "عن"

/** A chain is at most this long, and leaves at least this much text: else it is a wrong cut. */
const MAX_LENGTH = 500
const MIN_REST = 15
/** «أنّ X قال»: X is a name of at most this many words. */
const THAT_NAME_WORDS = 8
const SAYS = new Set(["قال", "قالت", "يقول", "تقول"])

/** A word without the punctuation around it ("(عَلَيْهِ", "قال:"), normalized. */
const plain = (word: string): string => normalizeForSearch(word).replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")

/** A numbering before the text: "10ـ", "2-87", "١٢ -". */
const NUMBERING = /^[\d٠-٩۰-۹]+([-ـ.][\d٠-٩۰-۹]*)*ـ?$|^[-ـ]$/

export function findIsnad(arabic: string): string | null {
    const words = [...arabic.matchAll(/\S+/g)].map((match) => ({ start: match.index, text: match[0], plain: plain(match[0]) }))
    let first = 0
    while (first < words.length && NUMBERING.test(words[first].text)) first += 1

    let end = -1
    let heard = false // after «سمعت / سألت»: the chain ends at the authority's name
    let links = 0
    for (let i = first; i < words.length; i += 1) {
        const word = words[i].plain
        if (heard) {
            if (SPEECH.has(word) || word === FROM) {
                end = words[i].start
                break
            }
            continue
        }
        if (word === FROM || TRANSMISSION.has(word)) links += 1
        if (!SPEECH.has(word)) continue
        const next = words[i + 1]?.plain ?? ""
        if (TRANSMISSION.has(next)) continue // «قال: حدثنا»: the chain goes on
        if (HEARD.has(next)) {
            heard = true
            links += 1
            i += 1
            continue
        }
        if (word === "ان") {
            // «أنّ أنس بن مالك قال»: the name after «أنّ» is the last narrator
            const says = words.slice(i + 1, i + 1 + THAT_NAME_WORDS).findIndex((item) => SAYS.has(item.plain) || item.plain === FROM)
            if (says > 0 && SAYS.has(words[i + 1 + says].plain)) {
                end = words[i + 1 + says].start
                break
            }
        }
        end = words[i].start
        break
    }
    if (end < 0 || links === 0) return null

    const start = words[first]?.start ?? 0
    const chain = arabic.slice(start, end).replace(/[\s:،,.؛;-]+$/u, "").trim()
    if (chain.split(/\s+/).length < 3 || chain.length > MAX_LENGTH || arabic.slice(end).trim().length < MIN_REST) return null
    return chain
}
