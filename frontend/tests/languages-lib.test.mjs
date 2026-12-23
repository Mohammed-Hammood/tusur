// Unit tests of the pure helpers of the languages app (no browser, no network).
// Run: npm run test:languages   (Node >= 22.18 runs the TypeScript files directly)
import { test } from "node:test"
import assert from "node:assert/strict"
import { toCourse, toLesson, toLessonSummary } from "../src/components/languages/lib/lingq.ts"
import { formatDuration, levelKey } from "../src/components/languages/lib/format.ts"
import { savedWordKey } from "../src/components/languages/lib/words.ts"
import { currentStreak, lastDays, localDateKey } from "../src/components/languages/lib/activity.ts"
import { filtersFromSearch, filtersToSearch } from "../src/components/languages/lib/url-filters.ts"
import { googleVoice } from "../src/components/languages/constants/tts-voices.ts"
import { splitForSpeech } from "../src/components/languages/lib/speech-text.ts"

// --- LingQ adapters (shapes taken from real LingQ answers) ---------------------------------
test("toCourse fills the missing fields", () => {
    const course = toCourse({ id: 66313, title: "ABSOLUTE Beginner", description: "  Start here. ", level: "Beginner 1", lessonsCount: 70, duration: 2952, imageUrl: null, originalImageUrl: "orig.webp", providerName: null, sharedByName: "IDEL", tags: null })
    assert.equal(course.description, "Start here.")
    assert.equal(course.imageUrl, "orig.webp")
    assert.equal(course.providerName, "IDEL")
    assert.deepEqual(course.tags, [])
})

test("toLessonSummary: audio flag and word count", () => {
    const lesson = toLessonSummary({ id: 1, title: "01. Saludos 1", duration: 27, wordCount: null, uniqueWordCount: 19, audio: "a.mp3", imageUrl: null })
    assert.equal(lesson.hasAudio, true)
    assert.equal(lesson.wordCount, 19)
})

test("toLesson keeps one translation per word, falls back to English, keeps spaces and timestamps", () => {
    const lesson = toLesson({
        id: 153385, title: "01. Saludos 1", collectionId: 66313, collectionTitle: "ABSOLUTE Beginner",
        tokenizedText: [[{
            text: "Hola Albert", index: 3, timestamp: [5.09, 8],
            tokens: [
                { text: "Hola", wordId: 1, translation: { en: "hello", ar: "مرحبًا", es: null } },
                { whitespace: " " },
                { text: "Albert", wordId: 2, translation: { en: "Albert" } },
                { text: "!" },
            ],
        }]],
    }, "ar")
    const sentence = lesson.paragraphs[0][0]
    assert.deepEqual(sentence.time, [5.09, 8])
    assert.deepEqual(sentence.tokens, [
        { kind: "word", text: "Hola", translation: "مرحبًا" },
        { kind: "text", text: " " },
        { kind: "word", text: "Albert", translation: "Albert" }, // no Arabic: English
        { kind: "text", text: "!" },
    ])
    assert.equal(lesson.courseId, 66313)
    assert.equal(lesson.nextLessonId, null)
})

// --- formatting / keys ------------------------------------------------------------------------
test("formatDuration", () => {
    assert.equal(formatDuration(27), "0:27")
    assert.equal(formatDuration(2952), "49:12")
    assert.equal(formatDuration(3725), "1:02:05")
    assert.equal(formatDuration(-5), "0:00")
})

test("levelKey", () => assert.equal(levelKey("Beginner 1"), "level_beginner_1"))

test("savedWordKey: one entry per word and language, whatever the case", () => {
    assert.equal(savedWordKey("es", "Hola"), savedWordKey("es", "hola"))
    assert.notEqual(savedWordKey("es", "hola"), savedWordKey("pt", "hola"))
    assert.equal(savedWordKey("srp", "Здраво"), "srp|здраво") // code unknown to the browser: still lower case
})

// --- streak / week ---------------------------------------------------------------------------
const day = (date, more = {}) => ({ date, lessons: [], seconds: 0, words: 0, reviews: 0, ...more })

test("currentStreak counts the days in a row up to today", () => {
    const today = new Date(2026, 10, 27, 15) // 27 Nov 2026
    const activity = [day("2026-11-24", { words: 1 }), day("2026-11-25", { seconds: 60 }), day("2026-11-26", { reviews: 2 }), day("2026-11-27", { lessons: [1] })]
    assert.equal(currentStreak(activity, today), 4)
})

test("currentStreak is not broken before the end of today", () => {
    const today = new Date(2026, 10, 27, 9)
    assert.equal(currentStreak([day("2026-11-25", { words: 1 }), day("2026-11-26", { words: 1 })], today), 2)
    assert.equal(currentStreak([day("2026-11-24", { words: 1 })], today), 0) // a day was missed
    assert.equal(currentStreak([day("2026-11-26"), day("2026-11-27")], today), 0) // empty days do not count
})

test("lastDays fills the empty days, oldest first", () => {
    const today = new Date(2026, 10, 27)
    const week = lastDays([day("2026-11-25", { seconds: 120 })], 7, today)
    assert.equal(week.length, 7)
    assert.equal(week[0].date, "2026-11-21")
    assert.equal(week[6].date, localDateKey(today))
    assert.equal(week.find((d) => d.date === "2026-11-25").seconds, 120)
})

// --- filters in the address -------------------------------------------------------------------
const isLanguage = (value) => ["ar", "en", "es", "ru", "fa"].includes(value)
const defaults = { source: "site", language: "en", level: 0, query: "", page: 1, limit: 12 }

test("filtersFromSearch: no filter in the address -> null", () => {
    assert.equal(filtersFromSearch(new URLSearchParams(""), defaults, isLanguage), null)
})

test("filtersFromSearch validates every value", () => {
    assert.deepEqual(filtersFromSearch(new URLSearchParams("lang=es&level=2&q=%20cuento%20&page=3"), defaults, isLanguage), { source: "site", language: "es", level: 2, query: "cuento", page: 3, limit: 12 })
    // the source: LingQ only when it is asked for
    assert.equal(filtersFromSearch(new URLSearchParams("source=lingq"), defaults, isLanguage).source, "lingq")
    assert.equal(filtersFromSearch(new URLSearchParams("source=other"), defaults, isLanguage).source, "site")
    // only the offered numbers of courses per page
    assert.equal(filtersFromSearch(new URLSearchParams("limit=24"), defaults, isLanguage).limit, 24)
    assert.equal(filtersFromSearch(new URLSearchParams("limit=1000"), defaults, isLanguage).limit, 12)
    // a language that is not taught here: the default one
    assert.equal(filtersFromSearch(new URLSearchParams("lang=de&level=2"), defaults, isLanguage).language, "en")
    assert.deepEqual(filtersFromSearch(new URLSearchParams("lang=<script>&level=9&page=-1"), defaults, isLanguage), { source: "site", language: "en", level: 0, query: "", page: 1, limit: 12 })
})

test("filtersToSearch writes only what differs from the defaults, and round-trips", () => {
    assert.equal(filtersToSearch({ source: "site", language: "es", level: 0, query: "", page: 1, limit: 12 }), "lang=es")
    const filters = { source: "lingq", language: "fa", level: 4, query: "té verde", page: 2, limit: 48 }
    assert.deepEqual(filtersFromSearch(new URLSearchParams(filtersToSearch(filters)), defaults, isLanguage), filters)
})

test("googleVoice: LingQ codes become Google codes, a language without a Google voice is null", () => {
    assert.equal(googleVoice("es"), "es")
    assert.equal(googleVoice("zh"), "zh-CN")
    assert.equal(googleVoice("zh-t"), "zh-TW")
    assert.equal(googleVoice("hk"), "yue")
    assert.equal(googleVoice("srp"), "sr")
    assert.equal(googleVoice("fa"), null)
    assert.equal(googleVoice(""), null)
})

test("splitForSpeech: a short text stays whole, a long one is cut where a reader pauses", () => {
    assert.deepEqual(splitForSpeech("  Hola,  mundo. ", 200), ["Hola, mundo."])
    assert.deepEqual(splitForSpeech("   ", 200), [])
    assert.deepEqual(splitForSpeech("One two. Three four five", 14), ["One two.", "Three four", "five"])
    assert.deepEqual(splitForSpeech("uno dos tres, cuatro cinco", 16), ["uno dos tres,", "cuatro cinco"])
})

test("splitForSpeech: every part fits and nothing is lost, also without spaces", () => {
    for (const text of ["سلام دنیا، این یک جمله است. ".repeat(30), "我们学习中文".repeat(80), "😀".repeat(151), "a".repeat(450)]) {
        const parts = splitForSpeech(text, 199)
        assert.ok(parts.every((part) => part.length > 0 && part.length <= 199 && part.isWellFormed()))
        assert.equal(parts.join("").replace(/\s/g, ""), text.replace(/\s/g, ""))
    }
})
