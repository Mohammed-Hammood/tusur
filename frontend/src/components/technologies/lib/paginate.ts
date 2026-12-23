/** One page of a list: the page is kept between the first and the last, so a page that no longer exists (after a filter) shows the last one. */
export function paginate<T>(items: readonly T[], page: number, size: number): { items: T[]; page: number; totalPages: number } {
    const totalPages = Math.max(1, Math.ceil(items.length / Math.max(1, size)))
    const current = Math.min(Math.max(1, Math.trunc(page) || 1), totalPages)
    return { items: items.slice((current - 1) * size, current * size), page: current, totalPages }
}
