// Unit tests of the number base converter: reading and writing numbers in bases 2-36, the steps, the text
// encodings and the repair of the saved data. Run: npm run test:bases
import { test } from "node:test"
import assert from "node:assert/strict"
import {
    digitsRange, divisionSteps, formatNumber, groupDigits, multiplicationSteps, parseNumber, placeValueTerms,
} from "../src/components/base-converter/lib/bases.ts"
import { bytesToText, decodeText, encodeText } from "../src/components/base-converter/lib/encodings.ts"
import { BASE_CONVERTER_DEFAULTS, repairBaseConverterData } from "../src/components/base-converter/lib/saved-data.ts"

const convert = (text, from, to, precision = 16) => {
    const parsed = parseNumber(text, from)
    assert.ok(parsed.ok, `${text} in base ${from}`)
    return formatNumber(parsed.value, to, { precision })
}

test("whole numbers between bases, both ways", () => {
    assert.equal(convert("156", 10, 2).text, "10011100")
    assert.equal(convert("10011100", 2, 10).text, "156")
    assert.equal(convert("9c", 16, 8).text, "234")
    assert.equal(convert("234", 8, 16).text, "9C")
    assert.equal(convert("1A3", 16, 10).text, "419")
    assert.equal(convert("Z", 36, 10).text, "35")
    assert.equal(convert("100", 6, 4).text, "210")
    // exact beyond Number.MAX_SAFE_INTEGER
    assert.equal(convert("123456789012345678901234567890", 10, 16).text, "18EE90FF6C373E0EE4E3F0AD2")
    assert.equal(convert("18EE90FF6C373E0EE4E3F0AD2", 16, 10).text, "123456789012345678901234567890")
})

test("signs, prefixes, separators and other digits are read", () => {
    assert.equal(convert("-1A3", 16, 10).text, "-419")
    assert.equal(convert("+42", 10, 2).text, "101010")
    assert.equal(convert("0x9C", 16, 10).text, "156")
    assert.equal(convert("0b1001_1100", 2, 10).text, "156")
    assert.equal(convert("1 234 567", 10, 16).text, "12D687")
    assert.equal(convert("٣٤٥", 10, 10).text, "345")
    assert.equal(convert("۱۲٫۵", 10, 2).text, "1100.1")
    assert.equal(convert("-0", 10, 2).text, "0")
})

test("fractions: exact when they end, cut when they do not", () => {
    assert.deepEqual(convert("101.101", 2, 10), { text: "5.625", cut: false })
    assert.deepEqual(convert("0.1", 10, 2, 8), { text: "0.00011001", cut: true })
    assert.deepEqual(convert("0.4", 12, 10, 6), { text: "0.333333", cut: true })
    assert.deepEqual(convert("0.1", 3, 9), { text: "0.3", cut: false })
    // a cut number typed back ("…") is read without the mark
    assert.equal(convert("0.333…", 10, 10).text, "0.333")
})

test("errors say what is wrong", () => {
    assert.deepEqual(parseNumber("", 10), { ok: false, error: { kind: "empty" } })
    assert.deepEqual(parseNumber("12", 2), { ok: false, error: { kind: "digit", char: "2" } })
    assert.deepEqual(parseNumber("G", 16), { ok: false, error: { kind: "digit", char: "G" } })
    assert.deepEqual(parseNumber("1.2.3", 10), { ok: false, error: { kind: "format" } })
    assert.deepEqual(parseNumber("1/3", 10), { ok: false, error: { kind: "format" } })
    assert.deepEqual(parseNumber("1".repeat(601), 10), { ok: false, error: { kind: "length" } })
})

test("lower case and digit groups", () => {
    const parsed = parseNumber("255", 10)
    assert.equal(formatNumber(parsed.value, 16, { precision: 8, lowercase: true }).text, "ff")
    assert.equal(groupDigits("10011100", 2), "1001 1100")
    assert.equal(groupDigits("1100", 2), "1100")
    assert.equal(groupDigits("1234567.891", 10), "1 234 567.891")
    assert.equal(groupDigits("-ABCDEF12", 16), "-ABCD EF12")
    assert.equal(digitsRange(2), "0–1")
    assert.equal(digitsRange(11), "0–9, A")
    assert.equal(digitsRange(16), "0–9, A–F")
})

test("steps: place values, divisions and multiplications", () => {
    assert.deepEqual(placeValueTerms("1A3", 16, 16).map(term => term.value), ["256", "160", "3"])
    assert.deepEqual(placeValueTerms("0.1", 2, 16).map(term => [term.power, term.value]), [[0, "0"], [-1, "0.5"]])
    assert.equal(placeValueTerms("1".repeat(30), 2, 16), null)
    const divisions = divisionSteps(156n, 2)
    assert.equal(divisions.length, 8)
    assert.equal([...divisions].reverse().map(step => step.digit).join(""), "10011100")
    assert.deepEqual(divisionSteps(0n, 16), [{ dividend: "0", quotient: "0", remainder: 0, digit: "0" }])
    assert.deepEqual(multiplicationSteps(1n, 10n, 2, 5, 16).map(step => step.digit).join(""), "00011")
    assert.deepEqual(multiplicationSteps(1n, 2n, 2, 5, 16), [{ fraction: "0.5", product: "1", digit: "1" }])
})

test("text encodings round-trip, in every language", () => {
    for (const text of ["", "Man", "Hello, World!", "مرحبا بالعالم", "سلام", "Привет", "¡Hola!", "😀"]) {
        for (const encoding of ["base64", "base64url", "base32", "hex"]) {
            const decoded = decodeText(encodeText(text, encoding), encoding)
            assert.ok(decoded.ok, `${encoding}: ${text}`)
            assert.equal(bytesToText(decoded.bytes), text)
        }
    }
    // RFC 4648 test vectors
    assert.equal(encodeText("foobar", "base64"), "Zm9vYmFy")
    assert.equal(encodeText("fo", "base64"), "Zm8=")
    assert.equal(encodeText("f", "base32"), "MY======")
    assert.equal(encodeText("foobar", "base32"), "MZXW6YTBOI======")
    assert.equal(encodeText("Man", "hex"), "4D 61 6E")
    assert.equal(encodeText("ÿþ", "base64url"), "w7_Dvg")
})

test("decoding refuses broken input", () => {
    assert.deepEqual(decodeText("TW!u", "base64"), { ok: false, error: { kind: "char", char: "!" } })
    assert.deepEqual(decodeText("T", "base64"), { ok: false, error: { kind: "length" } })
    assert.deepEqual(decodeText("4D6", "hex"), { ok: false, error: { kind: "length" } })
    assert.ok(decodeText("mzxw6ytboi", "base32").ok)
    const binary = decodeText("/w==", "base64")
    assert.ok(binary.ok)
    assert.equal(bytesToText(binary.bytes), null)
})

test("saved data is repaired", () => {
    for (const saved of [undefined, null, "broken", 42, []]) {
        assert.deepEqual(repairBaseConverterData(saved), BASE_CONVERTER_DEFAULTS)
    }
    const good = { value: "FF", base: 16, bases: [2, 16], precision: 32, lowercase: true, group: false, stepsTo: 2, encoding: "hex" }
    assert.deepEqual(repairBaseConverterData(good), good)
    const repaired = repairBaseConverterData({ value: "12", base: 99, bases: [2, 2, 1, 37, 16, "8"], precision: 7, encoding: "rot13" })
    assert.deepEqual(repaired.bases, [2, 16])
    assert.equal(repaired.base, 2)
    assert.equal(repaired.value, "1")
    assert.equal(repaired.precision, 16)
    assert.equal(repaired.encoding, "base64")
})
