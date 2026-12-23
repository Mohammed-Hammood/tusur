import type { MetadataRoute } from "next"
import { getBooksList } from "@/app/api/books/providers"
import { DefaultBooksFilters } from "@/components/books/constants"
import { bookPath } from "@/components/books/lib"
import { sitemapEntry } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"
import { Libraries } from "@/shared/types"

/**
 * The books for search engines: /sitemaps/books/sitemap.xml (robots.txt lists it). The books app has no
 * catalogue of its own (every library is searched live), so it lists what the books page shows without a
 * search: the first BOOK_PAGES pages of the default list (technology and programming books) of each library in
 * SITEMAP_LIBRARIES.
 */
/** Read again once a day. */
export const revalidate = 86_400

/**
 * The libraries whose books are listed. The Internet Archive is left out: its list is made of uploads, not a
 * catalogue, and holds spam and unlicensed copies of commercial books that the site must not promote.
 */
const SITEMAP_LIBRARIES = [Libraries.google, Libraries.openlibrary, Libraries.dbooks]

/** Pages of BOOKS_PER_PAGE books asked from each library. */
const BOOK_PAGES = 3
const BOOKS_PER_PAGE = 40

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const requests = SITEMAP_LIBRARIES.flatMap((library) =>
        Array.from({ length: BOOK_PAGES }, (_, i) =>
            getBooksList({ ...DefaultBooksFilters, library, page: i + 1, limit: BOOKS_PER_PAGE })))
    // a library that is down leaves out its own books only
    const pages = await Promise.allSettled(requests)
    const seen = new Set<string>()
    const books: MetadataRoute.Sitemap = []
    for (const page of pages) {
        if (page.status !== "fulfilled") continue
        for (const book of page.value.books) {
            const path = bookPath(book.library, book.id)
            if (!book.id || seen.has(path)) continue
            seen.add(path)
            books.push(sitemapEntry(path))
        }
    }
    return [{ ...sitemapEntry(AppRoutes.books), changeFrequency: "weekly", priority: 0.8 }, ...books]
}
