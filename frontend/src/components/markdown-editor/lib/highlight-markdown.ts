import { HIGHLIGHT_MAX_LENGTH, escapeHtml } from "@/components/html-compiler/lib"

const span = (token: string, text: string): string => `<span class="tok-${token}">${escapeHtml(text)}</span>`

/** Inline marks: `code`, **bold**, *italic*, ~~strike~~, [links](url) / ![images](url) and table pipes. */
const INLINE = /(`[^`\n]+`)|(\*\*[^*\n]+\*\*|__[^_\n]+__)|(~~[^~\n]+~~)|(\*[^*\s][^*\n]*\*|_[^_\s][^_\n]*_)|(!?\[[^\]\n]*\]\([^)\n]*\))|(\|)/g

function highlightInline(line: string): string {
    let out = ""
    let last = 0
    for (const match of line.matchAll(INLINE)) {
        const index = match.index ?? 0
        out += escapeHtml(line.slice(last, index))
        const [text, code, bold, strike, italic, link] = match
        if (code) out += span("string", text)
        else if (bold) out += span("type", text)
        else if (strike) out += span("comment", text)
        else if (italic) out += span("attr", text)
        else if (link) {
            const split = text.indexOf("](")
            out += span("function", text.slice(0, split + 1)) + span("property", text.slice(split + 1))
        } else out += span("punct", text)
        last = index + text.length
    }
    return out + escapeHtml(line.slice(last))
}

/**
 * Colors of the markdown editor, with the `tok-...` classes of the code editor themes:
 * headings, quotes, lists, fenced code, and the inline marks. Always escaped; very long text is only escaped.
 */
export function highlightMarkdown(source: string): string {
    if (source.length > HIGHLIGHT_MAX_LENGTH) return escapeHtml(source)

    let fence: string | null = null
    return source.split("\n").map((line) => {
        const fenceMark = /^\s*(```+|~~~+)/.exec(line)?.[1]
        if (fence) {
            if (fenceMark && fenceMark[0] === fence[0] && fenceMark.length >= fence.length) fence = null
            return fence ? span("string", line) : span("punct", line)
        }
        if (fenceMark) {
            fence = fenceMark
            return span("punct", line)
        }
        if (/^\s{0,3}#{1,6}(\s|$)/.test(line)) return span("keyword", line)
        if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(line)) return span("punct", line)

        const quote = /^(\s{0,3}>\s?)(.*)$/.exec(line)
        if (quote) return span("comment", quote[1]) + highlightInline(quote[2])

        const item = /^(\s*(?:[-*+]|\d+[.)])\s+)(\[[ xX]\]\s)?(.*)$/.exec(line)
        if (item) return span("control", item[1]) + (item[2] ? span("constant", item[2]) : "") + highlightInline(item[3])

        return highlightInline(line)
    }).join("\n")
}
