// Unit tests of the markdown editor's saved data: repair of anything read from the storage.
// Run: npm run test:markdown
import { test } from "node:test"
import assert from "node:assert/strict"
import { clampSplitRatio, contentOf, markdownEditorDefaults, repairMarkdownEditorData } from "../src/components/markdown-editor/lib/saved-data.ts"

const doc = (id, over = {}) => ({ id, title: "", content: `text ${id}`, updated: "2026-12-01T10:00:00.000Z", ...over })

test("nothing saved gives the sample document", () => {
    for (const saved of [undefined, null, "broken", 1, { documents: [] }]) {
        const data = repairMarkdownEditorData(saved)
        assert.deepEqual(data, markdownEditorDefaults())
        assert.equal(data.activeId, data.documents[0].id)
    }
})

test("valid saved data is kept as it is", () => {
    const saved = { documents: [doc("a"), doc("b", { title: "B" })], activeId: "b", syncScroll: false, splitRatio: 35, theme: "dark" }
    assert.deepEqual(repairMarkdownEditorData(saved), saved)
})

test("broken documents are dropped, the rest repaired", () => {
    const data = repairMarkdownEditorData({ documents: [doc("a", { title: 5, updated: null }), { id: "", content: "x" }, { id: "c" }, null], activeId: "gone" })
    assert.deepEqual(data.documents, [{ id: "a", title: "", content: "text a", updated: "" }])
    assert.equal(data.activeId, "a")
})

test("limits: 50 documents, 80-character titles, split 20-80, known themes", () => {
    const many = Array.from({ length: 60 }, (_, i) => doc(String(i)))
    const data = repairMarkdownEditorData({ documents: many, splitRatio: 95, theme: "blue" })
    assert.equal(data.documents.length, 50)
    assert.equal(data.splitRatio, 80)
    assert.equal(data.theme, "auto")
    assert.equal(repairMarkdownEditorData({ documents: [doc("a", { title: "x".repeat(200) })] }).documents[0].title.length, 80)
    assert.equal(clampSplitRatio(5), 20)
})

test("content of the active document", () => {
    assert.equal(contentOf([doc("a"), doc("b")], "b"), "text b")
    assert.equal(contentOf([doc("a")], "missing"), "")
})
