/** Libraries (book sources) the books API can ask. The value is what the URL, the filters and the favorites keep. */
export enum Libraries {
    google = "google",
    archive = "archive",
    openlibrary = "openlibrary",
    dbooks = "dbooks",
}

export type BooksLanguage = "all" | "en" | "ru" | "ar" | "fa"
export type BooksSort = "relevance" | "newest"

export interface BookLinkT {
    /** What the link is: "read", "pdf", "epub", "html", "text", "preview", "download" or "page". Translated in book.json (`link_<kind>`). */
    kind: string
    url: string
    /** Own name of the link when the source gives one (a chapter of a PDF, ...), "" otherwise. */
    label: string
}

/**
 * ONE shape for every library: the books API (api/books/route.ts) renames the fields of each source
 * to these ones and puts an empty string / an empty array for what a source does not provide.
 */
export interface BookTypes {
    id: string
    library: Libraries
    title: string
    subtitle: string
    /** Names joined with ", ". */
    authors: string
    publisher: string
    year: string
    /** Language code or name as the source gives it ("en", "English", ...). */
    language: string
    pages: string
    rating: string
    /** Display price ("Free", "29.99 USD", ...). */
    price: string
    isbn: string
    /** Cover image URL (https). */
    image: string
    description: string
    /** Page of the book on the source site. */
    url: string
    categories: string[]
    /** Places where the book can be read or downloaded. */
    links: BookLinkT[]
}

export interface BooksFiltersTypes {
    page: number
    limit: number
    query: string
    library: Libraries
    language: BooksLanguage
    sort: BooksSort
}

/** What the books API answers for a list. */
export interface BooksListResponseT {
    ok: boolean
    status: number
    error: string | null
    cached: boolean
    library: Libraries
    query: string
    page: number
    limit: number
    books: BookTypes[]
    books_count: number
}

/** What the books API answers for one book. */
export interface BookResponseT {
    ok: boolean
    status: number
    error: string | null
    cached: boolean
    book: BookTypes | null
}
