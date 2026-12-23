/**
 * The typing test itself, as a pure reducer (no React, no storage): it is unit tested with `node --test`.
 * Only type imports here, so Node can run the file directly.
 */

export type TypingCharStateT = "pending" | "correct" | "incorrect"
export type TypingCharT = { char: string; state: TypingCharStateT }
export type TypingStatusT = "idle" | "countdown" | "running" | "finished"

export type EngineOptionsT = {
    mode: "time" | "words"
    /** Length of a time test in seconds. */
    seconds: number
    /** Length of a word-count test. */
    words: number
    stopOnError: boolean
    noBackspace: boolean
}

export type EngineStateT = {
    options: EngineOptionsT
    status: TypingStatusT
    /** Seconds left before the start (status "countdown"). */
    countdown: number
    chars: TypingCharT[]
    /** The character to type now. */
    index: number
    textIndex: number
    /** Characters of the texts that were already finished. */
    carryCorrect: number
    carryIncorrect: number
    /** Wrong keys that did not move on ("stop on error"). */
    extraErrors: number
    /** Words finished (a space, a line or a text was passed). */
    wordsDone: number
    /** Seconds since the start (fractions while typing, whole seconds from the clock). */
    elapsed: number
    /** Net words per minute after every SAMPLE_SECONDS. */
    samples: number[]
    /** Mistakes per expected character. */
    misses: Record<string, number>
}

export type EngineActionT =
    | { type: "load"; texts: string[]; textIndex: number; options: EngineOptionsT; countdown: number }
    | { type: "countdown" }
    | { type: "key"; key: string; texts: string[]; elapsed: number }
    | { type: "tick"; elapsed: number }

/** Seconds between two points of the "speed during the test" chart. */
export const SAMPLE_SECONDS = 5

/** Words per minute: 5 characters are one word (rounded down, like the result of the test). */
export const wordsPerMinute = (characters: number, seconds: number): number =>
    seconds > 0 ? Math.floor(characters / 5 / (seconds / 60)) : 0

/** Keys typed with Shift or a dead key that some texts contain and most keyboards do not have. */
const REPLACEMENTS: [RegExp, string][] = [
    [/[\u201c\u201d\u201e\u00ab\u00bb]/g, "\""], [/[\u2018\u2019\u201a\u00b4]/g, "'"], [/[\u2013\u2014\u2015]/g, "-"],
    [/\u2026/g, "..."], [/\u00a0/g, " "],
    // Arabic diacritics (harakat, tanween, shadda) and the tatweel: texts are typed without them
    [/[\u064b-\u065f\u0670\u0640]/g, ""],
]

/**
 * A text from outside (a quote, a pasted text) made typeable: one kind of quote and dash, no Arabic diacritics, no tabs,
 * no spaces at the ends of the lines, at most one empty line.
 * Persian « » are kept for Persian texts (they are on the Persian keyboard).
 */
export function normalizeTypingText(text: string, keepGuillemets = false): string {
    let result = text.replace(/\r\n?/g, "\n").replace(/\t/g, "    ")
    for (const [pattern, value] of REPLACEMENTS) {
        result = result.replace(pattern, (match) => (keepGuillemets && (match === "«" || match === "»") ? match : value))
    }
    return result.split("\n").map((line) => line.replace(/\s+$/, "")).join("\n").replace(/\n{3,}/g, "\n\n").trim()
}

export const buildChars = (text: string): TypingCharT[] =>
    Array.from(text.trim().replace(/\r/g, "")).map((char) => ({ char, state: "pending" }))

const count = (chars: TypingCharT[], state: TypingCharStateT): number =>
    chars.reduce((sum, c) => sum + (c.state === state ? 1 : 0), 0)

/** The key that types a character (KeyboardEvent.key). */
export const expectedKey = (char: string): string => (char === "\n" ? "Enter" : char)

export const initialEngineState: EngineStateT = {
    options: { mode: "time", seconds: 60, words: 50, stopOnError: false, noBackspace: false },
    status: "idle", countdown: 0, chars: [], index: 0, textIndex: 0,
    carryCorrect: 0, carryIncorrect: 0, extraErrors: 0, wordsDone: 0, elapsed: 0, samples: [], misses: {},
}

/** Right and wrong characters of the whole test. */
export function totals(state: EngineStateT): { correct: number; incorrect: number; typed: number } {
    const correct = state.carryCorrect + count(state.chars, "correct")
    const incorrect = state.carryIncorrect + count(state.chars, "incorrect") + state.extraErrors
    return { correct, incorrect, typed: correct + incorrect }
}

/** Seconds that count for the speed: the whole time of a finished time test, else the time typed so far. */
export const speedSeconds = (state: EngineStateT): number =>
    state.options.mode === "time" && state.status === "finished" ? state.options.seconds : state.elapsed

/** Adds the speed points that are due (one per SAMPLE_SECONDS of the test). */
function withSamples(state: EngineStateT, elapsed: number): number[] {
    const due = Math.floor(elapsed / SAMPLE_SECONDS)
    if (due <= state.samples.length) return state.samples
    const { correct } = totals(state)
    const samples = [...state.samples]
    while (samples.length < due) samples.push(wordsPerMinute(correct, (samples.length + 1) * SAMPLE_SECONDS))
    return samples
}

/** Spaces after a line break are the indentation of code: they are skipped (counted right). */
function skipIndentation(chars: TypingCharT[], index: number): number {
    let next = index
    while (chars[next - 1]?.char === "\n" && chars[next]?.char === " ") {
        while (chars[next]?.char === " ") {
            chars[next] = { ...chars[next], state: "correct" }
            next++
        }
    }
    return next
}

function onKey(state: EngineStateT, key: string, texts: string[], elapsed: number): EngineStateT {
    if (state.status === "finished" || state.status === "countdown" || state.chars.length === 0) return state
    const { options } = state
    // a key after the end of a time test (before the clock noticed): the test is over, the key does not count
    if (state.status === "running" && options.mode === "time" && elapsed >= options.seconds) {
        return { ...state, elapsed: options.seconds, samples: withSamples(state, options.seconds), status: "finished" }
    }
    const started: EngineStateT = state.status === "idle" ? { ...state, status: "running", elapsed: 0 } : { ...state, elapsed }

    if (key === "Backspace") {
        if (options.noBackspace || started.index <= 0) return started
        const index = started.index - 1
        return { ...started, index, chars: started.chars.map((c, i) => (i === index ? { ...c, state: "pending" } : c)) }
    }

    const current = started.chars[started.index]
    const right = key === expectedKey(current.char)
    const misses = right ? started.misses : { ...started.misses, [current.char]: (started.misses[current.char] ?? 0) + 1 }

    // "stop on error": the wrong key is counted, the character stays to be typed
    if (!right && options.stopOnError) {
        return {
            ...started,
            misses,
            extraErrors: started.extraErrors + 1,
            chars: started.chars.map((c, i) => (i === started.index ? { ...c, state: "incorrect" } : c)),
        }
    }

    const chars = started.chars.map((c, i): TypingCharT => (i === started.index ? { ...c, state: right ? "correct" : "incorrect" } : c))
    let index = started.index + 1
    if (right) index = skipIndentation(chars, index)
    let wordsDone = started.wordsDone + (current.char === " " || current.char === "\n" ? 1 : 0)

    let next: EngineStateT
    if (index < chars.length) {
        next = { ...started, chars, index, misses, wordsDone }
    } else {
        // The text is finished: keep its score and go on with the next one.
        wordsDone += 1
        const textIndex = (started.textIndex + 1) % Math.max(texts.length, 1)
        next = {
            ...started,
            chars: buildChars(texts[textIndex] ?? ""),
            index: 0,
            textIndex,
            carryCorrect: started.carryCorrect + count(chars, "correct"),
            carryIncorrect: started.carryIncorrect + count(chars, "incorrect"),
            misses,
            wordsDone,
        }
    }

    if (options.mode === "words" && next.wordsDone >= options.words) {
        return { ...next, status: "finished", samples: withSamples(next, next.elapsed) }
    }
    return next
}

export function engineReducer(state: EngineStateT, action: EngineActionT): EngineStateT {
    switch (action.type) {
        case "load": {
            const text = action.texts[action.textIndex]
            return {
                ...initialEngineState,
                options: action.options,
                status: action.countdown > 0 ? "countdown" : "idle",
                countdown: action.countdown,
                chars: text ? buildChars(text) : [],
                textIndex: action.textIndex,
            }
        }
        case "countdown": {
            if (state.status !== "countdown") return state
            return state.countdown <= 1
                ? { ...state, countdown: 0, status: "running", elapsed: 0 }
                : { ...state, countdown: state.countdown - 1 }
        }
        case "tick": {
            if (state.status !== "running") return state
            const limit = state.options.mode === "time" ? state.options.seconds : Infinity
            // a key may have moved the time on already (it carries the exact time): never go back
            const elapsed = Math.min(Math.max(action.elapsed, state.elapsed), limit)
            if (elapsed === state.elapsed && elapsed < limit) return state
            const samples = withSamples(state, elapsed)
            return elapsed >= limit
                ? { ...state, elapsed, samples, status: "finished" }
                : { ...state, elapsed, samples }
        }
        case "key":
            return onKey(state, action.key, action.texts, action.elapsed)
    }
}
