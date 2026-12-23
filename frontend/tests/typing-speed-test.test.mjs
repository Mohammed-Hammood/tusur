// Unit tests of the typing speed test logic (no browser, no network).
// Run: npm run test:typing   (Node >= 22.18 runs the TypeScript files directly)
import { test } from "node:test"
import assert from "node:assert/strict"
import {
    engineReducer, initialEngineState, normalizeTypingText, speedSeconds, totals, wordsPerMinute,
} from "../src/components/typing-speed-test/lib/engine.ts"
import { bestWpm, comparableResults, keyOf, missesByKey, needsShift, practiceText, topMisses } from "../src/components/typing-speed-test/lib/results.ts"
import { goalStreak, lastDays, localDateKey, secondsOn } from "../src/components/typing-speed-test/lib/activity.ts"

const OPTIONS = { mode: "time", seconds: 60, words: 50, stopOnError: false, noBackspace: false }

/** A loaded test, then the keys typed one after the other. */
function run(texts, keys, options = {}, countdown = 0) {
    let state = engineReducer(initialEngineState, { type: "load", texts, textIndex: 0, options: { ...OPTIONS, ...options }, countdown })
    keys.forEach((key, i) => { state = engineReducer(state, { type: "key", key, texts, elapsed: i * 0.1 }) })
    return state
}

const keysOf = (text) => Array.from(text).map((char) => (char === "\n" ? "Enter" : char))

// --- typing -----------------------------------------------------------------------------------
test("right and wrong keys are counted, the first key starts the test", () => {
    const state = run(["abc def"], ["a", "x", "c"])
    assert.equal(state.status, "running")
    assert.equal(state.index, 3)
    assert.deepEqual(totals(state), { correct: 2, incorrect: 1, typed: 3 })
    assert.deepEqual(state.misses, { b: 1 })
})

test("Backspace takes the last character back (and does nothing at the start)", () => {
    let state = run(["abc"], ["a", "x", "Backspace"])
    assert.equal(state.index, 1)
    assert.equal(state.chars[1].state, "pending")
    state = run(["abc"], ["Backspace"])
    assert.equal(state.index, 0)
})

test("'Disable Backspace' keeps the mistakes", () => {
    const state = run(["abc"], ["a", "x", "Backspace"], { noBackspace: true })
    assert.equal(state.index, 2)
    assert.equal(totals(state).incorrect, 1)
})

test("'Stop on errors' counts the wrong key and waits for the right one", () => {
    const state = run(["abc"], ["a", "x", "y", "b"], { stopOnError: true })
    assert.equal(state.index, 2)
    assert.equal(state.chars[1].state, "correct")
    assert.deepEqual(totals(state), { correct: 2, incorrect: 2, typed: 4 })
    assert.deepEqual(state.misses, { b: 2 })
})

test("a finished text keeps its score and the next one starts", () => {
    const state = run(["ab", "cd"], ["a", "x", "c"])
    assert.equal(state.textIndex, 1)
    assert.equal(state.index, 1)
    assert.equal(state.carryCorrect, 1)
    assert.equal(state.carryIncorrect, 1)
    assert.equal(totals(state).correct, 2)
})

test("code: Enter types a line break and the indentation after it is skipped", () => {
    const state = run(["if x:\n    y"], keysOf("if x:\n"))
    assert.equal(state.chars[state.index].char, "y")
    assert.equal(totals(state).incorrect, 0)
})

// --- clock ------------------------------------------------------------------------------------
test("a time test ends when the time is over, with a speed point every 5 seconds", () => {
    let state = run(["a".repeat(500)], Array(100).fill("a"), { seconds: 30 })
    state = engineReducer(state, { type: "tick", elapsed: 30 })
    assert.equal(state.status, "finished")
    assert.equal(state.samples.length, 6)
    assert.equal(speedSeconds(state), 30)
    assert.equal(wordsPerMinute(totals(state).correct, speedSeconds(state)), 40)
})

test("a word-count test ends after the number of words", () => {
    const state = run(["one two three four"], keysOf("one two three "), { mode: "words", words: 3 })
    assert.equal(state.status, "finished")
    assert.equal(state.wordsDone, 3)
})

test("3-2-1: keys are ignored until the countdown is over, then the clock runs", () => {
    let state = run(["abc"], ["a"], {}, 3)
    assert.equal(state.status, "countdown")
    assert.equal(state.index, 0)
    for (let i = 0; i < 3; i++) state = engineReducer(state, { type: "countdown" })
    assert.equal(state.status, "running")
})

test("a key after the end of a time test finishes it and is not counted", () => {
    let state = run(["abcdef"], ["a"], { seconds: 30 })
    state = engineReducer(state, { type: "key", key: "b", texts: ["abcdef"], elapsed: 31 })
    assert.equal(state.status, "finished")
    assert.equal(totals(state).correct, 1)
    assert.equal(engineReducer(state, { type: "tick", elapsed: 31 }), state)
})

test("wordsPerMinute: 5 characters are a word, rounded down", () => {
    assert.equal(wordsPerMinute(200, 60), 40)
    assert.equal(wordsPerMinute(199, 60), 39)
    assert.equal(wordsPerMinute(10, 0), 0)
})

// --- texts ------------------------------------------------------------------------------------
test("normalizeTypingText makes quotes, dashes and spaces typeable", () => {
    assert.equal(normalizeTypingText("  “Hi” — it’s…\t ok  \r\n\r\n\r\nend "), "\"Hi\" - it's...     ok\n\nend")
    assert.equal(normalizeTypingText("«سلام»", true), "«سلام»")
    assert.equal(normalizeTypingText("دائماً مُحمَّد"), "دائما محمد")
    assert.equal(normalizeTypingText("`code`"), "`code`")
})

test("practiceText uses only words with the missed keys", () => {
    let i = 0
    const text = practiceText(["cat dog bird fish"], ["i"], () => (i++ % 2) * 0.6)
    assert.ok(text.length >= 895)
    assert.ok(text.split(" ").every((word) => word.includes("i")))
    assert.equal(practiceText(["cat dog"], [" "]), null)
})

// --- results ----------------------------------------------------------------------------------
test("keys: capitals and English Shift symbols belong to their key", () => {
    assert.equal(keyOf("A", "english"), "a")
    assert.equal(keyOf("!", "english"), "1")
    assert.equal(keyOf("Ж", "russian"), "ж")
    assert.ok(needsShift("A", "english") && needsShift("?", "english"))
    assert.ok(!needsShift("a", "english") && !needsShift("ب", "arabic"))
    assert.deepEqual(missesByKey({ A: 1, a: 2, "!": 1 }, "english"), { a: 3, 1: 1 })
    assert.deepEqual(topMisses({ a: 1, b: 3, c: 2 }, 2), [["b", 3], ["c", 2]])
})

test("best result: same language and level, practice tests left out", () => {
    const history = [
        { wpm: 50, language: "english", level: 0, practice: true },
        { wpm: 40, language: "english", level: 0 },
        { wpm: 60, language: "english", level: 1 },
        { wpm: 45, language: "arabic", level: 0 },
    ]
    assert.equal(bestWpm(comparableResults(history, "english", 0)), 40)
    assert.equal(bestWpm(comparableResults(history, "persian", 0)), null)
})

// --- daily goal -------------------------------------------------------------------------------
const day = (offset) => { const d = new Date(2026, 10, 27); d.setDate(d.getDate() - offset); return localDateKey(d) }

test("streak: days in a row with the goal reached; today does not break it yet", () => {
    const today = new Date(2026, 10, 27)
    const activity = [{ date: day(3), seconds: 600 }, { date: day(2), seconds: 300 }, { date: day(1), seconds: 300 }, { date: day(0), seconds: 100 }]
    assert.equal(goalStreak(activity, 300, today), 3)
    assert.equal(goalStreak([...activity.slice(0, 3), { date: day(0), seconds: 400 }], 300, today), 4)
    assert.equal(goalStreak(activity, 0, today), 0)
    assert.equal(secondsOn(activity, today), 100)
})

test("lastDays: the last days oldest first, empty days included", () => {
    const days = lastDays([{ date: day(1), seconds: 60 }], 3, new Date(2026, 10, 27))
    assert.deepEqual(days.map((d) => [localDateKey(d.date), d.seconds]), [[day(2), 0], [day(1), 60], [day(0), 0]])
})
