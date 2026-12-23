// Unit tests of the currency converter's saved data: repair of anything read from the storage, and the history.
// Run: npm run test:currency
import { test } from "node:test"
import assert from "node:assert/strict"
import { CURRENCY_DEFAULTS, isCurrencyCode, repairCurrencyData, withHistoryItem } from "../src/components/currency-converter/lib/saved-data.ts"

const item = (over = {}) => ({ id: "1", created: "2026-01-01T00:00:00.000Z", amount: 1, from: "USD", to: "EUR", rate: 0.9, result: 0.9, ...over })

test("nothing saved gives the defaults and an empty history", () => {
    for (const saved of [undefined, null, "broken", 42, []]) {
        assert.deepEqual(repairCurrencyData(saved), { ...CURRENCY_DEFAULTS, history: [] })
    }
})

test("valid saved data is kept as it is", () => {
    const old = { amount: "250", from: "GBP", to: "JPY", decimals: "2", history: [item()] }
    assert.deepEqual(repairCurrencyData(old), old)
})

test("broken fields fall back one by one", () => {
    const repaired = repairCurrencyData({ amount: 5, from: "XXX", to: "EUR", decimals: "3", history: [item(), item({ rate: "x" }), { id: 2 }] })
    assert.deepEqual(repaired, { amount: "1", from: "USD", to: "EUR", decimals: "auto", history: [item()] })
})

test("currency codes", () => {
    assert.equal(isCurrencyCode("USD"), true)
    assert.equal(isCurrencyCode("usd"), false)
    assert.equal(isCurrencyCode(undefined), false)
})

test("history: newest first, the same conversion once, at most 10", () => {
    let history = []
    for (let i = 1; i <= 12; i++) history = withHistoryItem(history, { amount: i, from: "USD", to: "EUR", rate: 1, result: i })
    assert.equal(history.length, 10)
    assert.equal(history[0].amount, 12)
    const again = withHistoryItem(history, { amount: 5, from: "USD", to: "EUR", rate: 2, result: 10 })
    assert.equal(again.length, 10)
    assert.deepEqual([again[0].amount, again[0].rate], [5, 2])
    assert.equal(again.filter(h => h.amount === 5).length, 1)
})
