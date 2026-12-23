// Unit tests of the news mini-app: reading RSS/Atom feeds, the filters, and the repair of the saved data.
// Run: npm run test:news
import { test } from "node:test"
import assert from "node:assert/strict"
import { parseFeed } from "../src/components/news/lib/parse-feed.ts"
import { filterArticles, normalizeSearch } from "../src/components/news/lib/filter-articles.ts"
import { NEWS_DEFAULTS, repairNewsData } from "../src/components/news/lib/saved-data.ts"
import { newsSearchOf, parseNewsSearch } from "../src/components/news/lib/news-url.ts"
import { fetchNewsByLanguage } from "../src/components/news/lib/fetch-feeds.ts"
import { NEWS_FEEDS } from "../src/shared/constants/news-feeds.ts"
import { existsSync } from "node:fs"

const feed = { id: "demo", name: "Demo", url: "https://example.com/feed" }

const RSS = `<?xml version="1.0"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
  <item>
    <title>Old &amp; gold</title>
    <link>https://example.com/old</link>
    <pubDate>Mon, 01 Jun 2026 10:00:00 GMT</pubDate>
    <description><![CDATA[<p>An <b>older</b> story&nbsp;here.</p>]]></description>
  </item>
  <item>
    <title>New chip</title>
    <link>https://example.com/new</link>
    <pubDate>Tue, 02 Jun 2026 10:00:00 GMT</pubDate>
    <media:content url="https://example.com/chip.jpg" medium="image"/>
    <description>A faster chip.</description>
  </item>
  <item><title>No link</title></item>
  <item><title>Bad link</title><link>javascript:alert(1)</link></item>
</channel>
</rss>`

const ATOM = `<?xml version="1.0"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <entry>
    <title type="html">Atom &lt;i&gt;entry&lt;/i&gt;</title>
    <link rel="alternate" href="https://example.com/atom"/>
    <updated>2026-06-03T08:00:00Z</updated>
    <summary>Hello &#8212; world</summary>
    <content type="html">&lt;img src="/pic.png"&gt;</content>
  </entry>
</feed>`

test("RSS: plain text, http(s) links only, newest first", () => {
    const articles = parseFeed(RSS, feed, "en")
    assert.deepEqual(articles.map((a) => a.title), ["New chip", "Old & gold"])
    assert.equal(articles[0].image, "https://example.com/chip.jpg")
    assert.equal(articles[0].publishedAt, "2026-06-02T10:00:00.000Z")
    assert.equal(articles[1].summary, "An older story here.")
    assert.equal(articles[1].image, "")
    assert.ok(articles.every((a) => a.sourceId === "demo" && a.source === "Demo" && a.language === "en"))
    assert.ok(articles[0].id.startsWith("demo-"))
})

test("Atom: the alternate link, entities and a relative image", () => {
    const [article] = parseFeed(ATOM, feed, "ar")
    assert.equal(article.title, "Atom entry")
    assert.equal(article.url, "https://example.com/atom")
    assert.equal(article.summary, "Hello — world")
    assert.equal(article.image, "https://example.com/pic.png")
    assert.equal(article.language, "ar")
})

test("a broken or unknown document gives no articles", () => {
    assert.deepEqual(parseFeed("<html><body>nope</body></html>", feed, "en"), [])
    assert.deepEqual(parseFeed("", feed, "en"), [])
})

test("filters: source, search (accents and Arabic letters) and order", () => {
    const article = (id, sourceId, title, publishedAt) =>
        ({ id, title, summary: "", url: `https://e.com/${id}`, image: "", source: sourceId, sourceId, publishedAt, language: "en" })
    const list = [
        article("a", "one", "Café robots", "2026-06-01T00:00:00Z"),
        article("b", "two", "أخبار الذكاء", "2026-06-03T00:00:00Z"),
        article("c", "one", "Chips", "2026-06-02T00:00:00Z"),
    ]
    assert.deepEqual(filterArticles(list, { search: "", source: "all", sort: "newest" }).map((a) => a.id), ["b", "c", "a"])
    assert.deepEqual(filterArticles(list, { search: "", source: "all", sort: "oldest" }).map((a) => a.id), ["a", "c", "b"])
    assert.deepEqual(filterArticles(list, { search: "", source: "one", sort: "newest" }).map((a) => a.id), ["c", "a"])
    assert.deepEqual(filterArticles(list, { search: "CAFE", source: "all", sort: "newest" }).map((a) => a.id), ["a"])
    assert.deepEqual(filterArticles(list, { search: "اخبار", source: "all", sort: "newest" }).map((a) => a.id), ["b"])
    assert.equal(normalizeSearch("Ёлка"), "елка")
})

test("saved data: nothing or garbage gives the defaults", () => {
    for (const saved of [undefined, null, "broken", 42, []]) assert.deepEqual(repairNewsData(saved), NEWS_DEFAULTS)
})

test("saved data: broken fields fall back one by one", () => {
    const good = { id: "x", title: "T", url: "https://e.com/x", source: "S", language: "fa", at: "2026-06-01T00:00:00.000Z" }
    const repaired = repairNewsData({
        language: "de",
        sort: "oldest",
        pageSize: 13,
        readIds: ["a", 1, "b"],
        recent: [good, { ...good, id: "y", url: "javascript:x" }, { ...good, id: "z", language: "xx" }, { ...good, id: "w", at: "nope" }],
    })
    assert.equal(repaired.language, null)
    assert.equal(repaired.sort, "oldest")
    assert.equal(repaired.pageSize, 12)
    assert.equal(repairNewsData({ pageSize: 48 }).pageSize, 48)
    assert.deepEqual(repaired.readIds, ["a", "b"])
    assert.deepEqual(repaired.recent.map((item) => item.id), ["x", "w"])
    assert.equal(repaired.recent[1].at, new Date(0).toISOString())
})

test("address: a shared link keeps only valid values", () => {
    assert.deepEqual(parseNewsSearch("?lang=ar&source=aitnews&q=ai&sort=oldest&page=3"), { language: "ar", source: "aitnews", search: "ai", sort: "oldest", page: 3 })
    assert.deepEqual(parseNewsSearch("?lang=de&source=<x>&sort=best&page=-1"), {})
    assert.deepEqual(parseNewsSearch(""), {})
    assert.equal(parseNewsSearch(`?q=${"a".repeat(500)}`).search.length, 100)
})

test("address: only what differs from the defaults, and it reads back the same", () => {
    const defaults = { language: null, source: "all", search: "", sort: "newest", page: 1 }
    assert.equal(newsSearchOf(defaults), "")
    const view = { language: "fa", source: "zoomit", search: " gpu ", sort: "oldest", page: 2 }
    const query = newsSearchOf(view)
    assert.equal(query, "?lang=fa&source=zoomit&q=gpu&sort=oldest&page=2")
    assert.deepEqual(parseNewsSearch(query), { ...view, search: "gpu" })
})

test("a feed that goes down keeps its last articles, marked stale", async () => {
    const original = globalThis.fetch
    const [first, ...others] = NEWS_FEEDS.en
    let up = true
    globalThis.fetch = async (url) => {
        if (url === first.url && up) return new Response(RSS, { status: 200 })
        return new Response("down", { status: 503 })
    }
    try {
        const before = await fetchNewsByLanguage("en")
        assert.equal(before.articles.length, 2)
        assert.deepEqual(before.sources[0], { id: first.id, name: first.name, ok: true, stale: false, count: 2 })
        assert.ok(before.sources.slice(1).every((source) => !source.ok && !source.stale && source.count === 0))
        assert.equal(before.sources.length, others.length + 1)

        up = false
        const after = await fetchNewsByLanguage("en")
        assert.deepEqual(after.articles.map((a) => a.url), before.articles.map((a) => a.url))
        assert.deepEqual(after.sources[0], { id: first.id, name: first.name, ok: false, stale: true, count: 2 })
    } finally {
        globalThis.fetch = original
    }
})

test("every feed has its icon in public/images/news-sources", () => {
    const missing = Object.values(NEWS_FEEDS).flat().filter((feed) => !existsSync(new URL(`../public/images/news-sources/${feed.id}.png`, import.meta.url)))
    assert.deepEqual(missing.map((feed) => feed.id), [])
})
