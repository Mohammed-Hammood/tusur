import { XMLParser } from "fast-xml-parser"
import { MAX_PER_FEED, SUMMARY_LENGTH } from "../constants"
import type { NewsArticleT, NewsFeedT, NewsLanguageT } from "../types"

type Node = Record<string, unknown>

const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    textNodeName: "#text",
    trimValues: true,
})

const NAMED_ENTITIES: Record<string, string> = {
    nbsp: " ", amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'",
    hellip: "…", mdash: "—", ndash: "–", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“",
}

const IMAGE_EXTENSION = /\.(jpe?g|png|webp|gif|avif)(\?|$)/i

function asArray<T>(value: T | T[] | undefined | null): T[] {
    if (value === undefined || value === null) return []
    return Array.isArray(value) ? value : [value]
}

const isNode = (value: unknown): value is Node => typeof value === "object" && value !== null

function text(value: unknown): string {
    if (typeof value === "string") return value
    if (typeof value === "number") return String(value)
    if (isNode(value) && value["#text"] != null) return String(value["#text"])
    return ""
}

function decodeEntities(value: string): string {
    return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
        if (entity[0] === "#") {
            const code = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10)
            return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : match
        }
        return NAMED_ENTITIES[entity.toLowerCase()] ?? match
    })
}

function toPlainText(html: string): string {
    const withoutTags = html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ")
    return decodeEntities(withoutTags).replace(/\s+/g, " ").trim()
}

function truncate(value: string, max: number): string {
    if (value.length <= max) return value
    const cut = value.slice(0, max)
    return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max * 0.6))}…`
}

/** Only absolute http(s) addresses are kept. */
function safeUrl(value: string, base?: string): string {
    try {
        const url = new URL(decodeEntities(value.trim()), base)
        return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : ""
    } catch {
        return ""
    }
}

function linkOf(item: Node): string {
    const links = asArray(item.link as unknown)
    const chosen = links.find((link) => isNode(link) && (!link["@_rel"] || link["@_rel"] === "alternate")) ?? links[0]
    if (isNode(chosen) && chosen["@_href"]) return safeUrl(String(chosen["@_href"]))
    return safeUrl(text(chosen)) || safeUrl(text(item.guid))
}

function imageOf(item: Node, link: string, html: string): string {
    const candidates: { url: string; type: string }[] = []
    const push = (node: unknown, urlKey: string) => {
        if (!isNode(node) || !node[urlKey]) return
        candidates.push({ url: String(node[urlKey]), type: `${node["@_type"] ?? ""}${node["@_medium"] ?? ""}` })
    }
    asArray(item["media:content"]).forEach((node) => push(node, "@_url"))
    asArray(item["media:thumbnail"]).forEach((node) => push(node, "@_url"))
    asArray(item.enclosure).forEach((node) => push(node, "@_url"))
    asArray(item["itunes:image"]).forEach((node) => push(node, "@_href"))

    for (const candidate of candidates) {
        const isImage = candidate.type.startsWith("image") || IMAGE_EXTENSION.test(candidate.url)
        const url = isImage || !candidate.type ? safeUrl(candidate.url, link) : ""
        if (url) return url
    }
    const inline = /<img[^>]+src=["']([^"']+)["']/i.exec(html)
    return inline ? safeUrl(inline[1], link) : ""
}

function dateOf(item: Node): string {
    for (const key of ["pubDate", "dc:date", "published", "updated", "date"]) {
        const raw = text(item[key])
        if (!raw) continue
        const date = new Date(raw)
        if (!Number.isNaN(date.getTime())) return date.toISOString()
    }
    return ""
}

/** A short, stable id for an address (djb2). */
function hash(value: string): string {
    let result = 5381
    for (let index = 0; index < value.length; index++) result = ((result << 5) + result + value.charCodeAt(index)) | 0
    return (result >>> 0).toString(36)
}

function itemsOf(xml: string): Node[] {
    const doc = parser.parse(xml) as Node
    const rss = doc.rss
    if (isNode(rss)) {
        const channel = asArray(rss.channel as Node | Node[])[0]
        return isNode(channel) ? asArray(channel.item as Node | Node[]) : []
    }
    const atom = doc.feed
    if (isNode(atom)) return asArray(atom.entry as Node | Node[])
    const rdf = doc["rdf:RDF"]
    if (isNode(rdf)) return asArray(rdf.item as Node | Node[])
    return []
}

/** Turns RSS 2.0, Atom or RSS 1.0 into the one article shape of the app (newest first, at most MAX_PER_FEED). */
export function parseFeed(xml: string, feed: NewsFeedT, language: NewsLanguageT): NewsArticleT[] {
    const articles: NewsArticleT[] = []

    for (const item of itemsOf(xml)) {
        if (!isNode(item)) continue
        const url = linkOf(item)
        const title = toPlainText(text(item.title))
        if (!url || !title) continue

        const description = text(item.description) || text(item.summary)
        const content = text(item["content:encoded"]) || text(item.content)
        const summary = truncate(toPlainText(description || content), SUMMARY_LENGTH)

        articles.push({
            id: `${feed.id}-${hash(url)}`,
            title,
            summary: summary === title ? "" : summary,
            url,
            image: imageOf(item, url, `${content} ${description}`),
            source: feed.name,
            sourceId: feed.id,
            publishedAt: dateOf(item),
            language,
        })
    }

    return articles
        .sort((a, b) => Date.parse(b.publishedAt || "0") - Date.parse(a.publishedAt || "0"))
        .slice(0, MAX_PER_FEED)
}
