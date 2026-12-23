/** Words a minute of an average reader. */
const WORDS_PER_MINUTE = 200

export type TextStatsT = { words: number; characters: number; minutes: number }

/** Words (any script), characters and the reading time in whole minutes (at least 1 when there is text). */
export function getTextStats(text: string): TextStatsT {
    const words = text.match(/[\p{L}\p{N}][\p{L}\p{N}'’_-]*/gu)?.length ?? 0
    return { words, characters: text.length, minutes: words ? Math.max(1, Math.round(words / WORDS_PER_MINUTE)) : 0 }
}
