export type MarkdownHeadingT = {
    level: number
    text: string
    /** Where the heading line starts in the text. */
    offset: number
}

const FENCE = /^\s*(```+|~~~+)/
/** Same rule as the editor's highlighter, so the headings here and the colored ones in the editor are the same. */
export const HEADING_LINE = /^\s{0,3}(#{1,6})(?:\s+(.*?))?\s*#*\s*$/

/** The "#" headings of the text, in order, outside fenced code blocks. */
export function getMarkdownHeadings(source: string): MarkdownHeadingT[] {
    const headings: MarkdownHeadingT[] = []
    let fence: string | null = null
    let offset = 0
    for (const line of source.split("\n")) {
        const mark = FENCE.exec(line)?.[1]
        if (fence) {
            if (mark && mark[0] === fence[0] && mark.length >= fence.length) fence = null
        } else if (mark) {
            fence = mark
        } else {
            const match = HEADING_LINE.exec(line)
            if (match) {
                // the marks of the inline text (**, `, links) are not shown in the outline
                const text = (match[2] ?? "").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`~]/g, "").trim()
                headings.push({ level: match[1].length, text, offset })
            }
        }
        offset += line.length + 1
    }
    return headings
}
