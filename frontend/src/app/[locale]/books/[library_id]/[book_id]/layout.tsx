import { QueryClient, HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { Endpoints } from "@/shared/constants";
import type { Metadata } from "next";
import { bookPath, isLibrary } from "@/components/books/lib";
import { pageAlternates } from "@/shared/lib/site-url";
import { getBook } from "@/app/api/books/providers";
import { BookResponseT } from "@/shared/types";

type Props = {
    children: React.ReactNode
    params: Promise<{
        locale: string
        book_id: string
        library_id: string
    }>
}

const decode = (value: string): string => {
    try { return decodeURIComponent(value) } catch { return value }
}

/** Description length for search results. */
const DESCRIPTION_LENGTH = 160

/** The book's title, description and cover, and its own address in every language (not the home page's). */
export async function generateMetadata(props: Props): Promise<Metadata> {
    const params = await props.params
    const library_id = decode(params.library_id)
    const book_id = decode(params.book_id)
    if (!isLibrary(library_id)) return {}
    const alternates = pageAlternates(params.locale, bookPath(library_id, book_id))
    try {
        const book = await getBook(library_id, book_id)
        if (!book) return { alternates }
        const text = book.description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
        const description = text.length > DESCRIPTION_LENGTH ? `${text.slice(0, DESCRIPTION_LENGTH - 1).trimEnd()}…` : text
        return {
            title: book.authors ? `${book.title} – ${book.authors}` : book.title,
            description: description || undefined,
            openGraph: { images: book.image ? [book.image] : [] },
            alternates,
        }
    } catch {
        return { alternates }
    }
}

export default async function BookLayout(props: Props) {
    const params = await props.params;

    const {
        children
    } = props;

    const book_id = decode(params.book_id)
    const library_id = decode(params.library_id)
    const url = Endpoints.bookDetails({ book_id, library_id })
    const queryClient = new QueryClient()

    if (url && isLibrary(library_id)) {
        await queryClient.prefetchQuery({
            queryKey: [url],
            queryFn: async (): Promise<BookResponseT> => {
                const book = await getBook(library_id, book_id)
                // Throwing keeps a missing book out of the cache (the page then asks the API itself).
                if (!book) throw new Error("Book not found")
                return { ok: true, status: 200, error: null, cached: false, book }
            },
        })
    }

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            {children}
        </HydrationBoundary>
    )
}