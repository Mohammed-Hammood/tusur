/** The shared rating of one technology, as the API gives it (backend/technologies). */
export type RatingSummary = { technology: string; average: number | null; count: number }

/** The same, with this visitor's own rating (null when they have not rated it). */
export type TechnologyRating = RatingSummary & { rating: number | null }

export const MAX_RATING = 5

/** The summaries keyed by technology id. */
export function ratingsById(items: readonly RatingSummary[]): Record<string, RatingSummary> {
    return Object.fromEntries(items.map((item) => [item.technology, item]))
}

/** The average rounded to one decimal ("4.3"), or "" when nobody has rated yet. */
export function formatAverage(average: number | null | undefined, locale: string): string {
    if (average === null || average === undefined) return ""
    return new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(average)
}

/** How full each of the five stars is (0, 0.5 or 1), for drawing an average. */
export function starFills(average: number | null | undefined): number[] {
    const value = Math.max(0, Math.min(MAX_RATING, average ?? 0))
    return Array.from({ length: MAX_RATING }, (_, index) => {
        const rest = value - index
        return rest >= 0.75 ? 1 : rest >= 0.25 ? 0.5 : 0
    })
}
