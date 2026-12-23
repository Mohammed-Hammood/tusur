/**
 * Scroll position on one side for a position on the other one.
 * The anchors are the tops of the same headings on both sides (plus the start and the end), so a heading on one
 * side comes to the same place as its heading on the other side, and the text between them is scrolled in step.
 * Without the same number of anchors on both sides it falls back to the same percentage.
 */
export function mapScroll(position: number, from: number[], to: number[], fromMax: number, toMax: number): number {
    if (from.length !== to.length || from.length < 2) return fromMax > 0 ? (position / fromMax) * toMax : 0
    for (let i = 0; i < from.length - 1; i++) {
        if (position <= from[i + 1] || i === from.length - 2) {
            const span = from[i + 1] - from[i]
            const ratio = span > 0 ? Math.min(1, Math.max(0, (position - from[i]) / span)) : 0
            return Math.min(toMax, Math.max(0, to[i] + ratio * (to[i + 1] - to[i])))
        }
    }
    return 0
}

/** Anchor list for `mapScroll`: 0, the heading tops (never going back), the end. */
export function anchors(tops: number[], max: number): number[] {
    const list = [0]
    for (const top of tops) list.push(Math.min(max, Math.max(list[list.length - 1], top)))
    list.push(Math.max(max, list[list.length - 1]))
    return list
}
