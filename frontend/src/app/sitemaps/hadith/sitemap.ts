import type { MetadataRoute } from "next"
import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants/endpoints"
import { sitemapEntry } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

/**
 * The hadith pages for search engines, in sitemaps of HADITH_PER_SITEMAP hadith each (the first also lists the app's
 * page and the contents page of every book):
 * /sitemaps/hadith/sitemap/0.xml, /1.xml... (robots.txt lists them). Each hadith is given at its address in the
 * default language, with its addresses in the other languages as alternates.
 */
const HADITH_PER_SITEMAP = 10_000
/** The list grows only with a backend deploy: read again once a day. */
export const revalidate = 86_400

type NumbersT = { items: [string, string][]; count: number }
type BooksT = { items: { key: string }[] }

const readNumbers = (offset: number, limit: number) =>
    request<NumbersT>(Endpoints.hadithNumbers(offset, limit), { next: { revalidate } })

/** How many hadith sitemaps there are (robots.txt reads it too). */
export async function hadithSitemapCount(): Promise<number> {
    try {
        const { count } = await readNumbers(0, 1)
        return Math.max(1, Math.ceil(count / HADITH_PER_SITEMAP))
    } catch {
        // the API cannot be reached (a build without it): one sitemap, filled when the API answers
        return 1
    }
}

export async function generateSitemaps() {
    const count = await hadithSitemapCount()
    return Array.from({ length: count }, (_, id) => ({ id }))
}

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
    const id = Number(await props.id) || 0
    let numbers: NumbersT
    try {
        numbers = await readNumbers(id * HADITH_PER_SITEMAP, HADITH_PER_SITEMAP)
    } catch {
        return id === 0 ? [sitemapEntry(AppRoutes.hadith)] : []
    }
    const pages = numbers.items.map(([book, number]) => sitemapEntry(AppRoutes.hadith_item({ book, number })))
    if (id !== 0) return pages
    // the hadith app's own page opens the first sitemap, then the contents of every book
    const books = await request<BooksT>(Endpoints.hadithBooks, { next: { revalidate } }).catch(() => ({ items: [] }))
    const contents = books.items.map((book) => ({ ...sitemapEntry(AppRoutes.hadith_book(book.key)), priority: 0.7 }))
    return [{ ...sitemapEntry(AppRoutes.hadith), priority: 0.8 }, ...contents, ...pages]
}
