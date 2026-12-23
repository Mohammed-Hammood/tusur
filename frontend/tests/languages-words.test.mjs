// Unit tests of the word translations of the site's own lessons (no browser, no network).
// Run: npm run test:languages-words
import { test } from "node:test"
import assert from "node:assert/strict"
import { lessonWords, tokenizeText } from "../src/components/languages/lib/own.ts"
import { translateWords } from "../src/components/languages/lib/translate-words.ts"

const words = (paragraphs) => paragraphs.flat().flatMap((s) => s.tokens).filter((token) => token.kind === "word")

test("lessonWords: each word once, in lower case, without numbers", () => {
    assert.deepEqual(lessonWords("Hola, amigo. ¡hola! 25 ۱۲", "es"), ["hola", "amigo"])
})

test("lessonWords keeps the Persian words written with a half space whole", () => {
    assert.deepEqual(lessonWords("من می\u200cخورم.\n\nمن!", "fa"), ["من", "می\u200cخورم"])
})

test("tokenizeText puts the saved translations on the words", () => {
    const found = words(tokenizeText("Hola, amigo constructor", "es", { hola: "hello" }))
    assert.deepEqual(found.map((word) => word.translation), ["hello", "", ""])
})

test("translateWords: one line per word, in requests of a limited length", async () => {
    const many = Array.from({ length: 400 }, (_, i) => `word${i}`)
    const requests = []
    const found = await translateWords(many, async (text) => { requests.push(text); return text.toUpperCase() })
    assert.equal(found.size, 400)
    assert.equal(found.get("word399"), "WORD399")
    assert.ok(requests.length > 1 && requests.every((text) => text.length <= 900))
})

test("translateWords: an answer with other lines never moves a translation to another word", async () => {
    // joins the lines of anything longer than two words
    const translate = async (text) => (text.split("\n").length > 2 ? text.replaceAll("\n", " ") : text.toUpperCase())
    const found = await translateWords(["a", "b", "c", "d", "e"], translate)
    assert.deepEqual([...found], [["a", "A"], ["b", "B"], ["c", "C"], ["d", "D"], ["e", "E"]])
})
